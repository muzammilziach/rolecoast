import { apiErrorSchema } from "@rolecoast/contracts";
import type { ZodType } from "zod";
import { ApiClientError } from "./errors";

export type QueryValue = string | number | boolean | undefined;

interface BaseRequestOptions {
  token: string;
  baseUrl: string;
  path: string;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, QueryValue>;
  body?: unknown;
}

interface ApiRequestOptions<T> extends BaseRequestOptions {
  schema: ZodType<T>;
}

function requestUrl(baseUrl: string, path: string): URL {
  const absolute = `${baseUrl}${path}`;

  if (/^https?:\/\//i.test(absolute)) return new URL(absolute);

  if (typeof window === "undefined") {
    throw new Error("The API base URL must be absolute on the server.");
  }

  return new URL(absolute, window.location.origin);
}

async function send(options: BaseRequestOptions): Promise<Response> {
  const url = requestUrl(options.baseUrl, options.path);

  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value === undefined || value === "") continue;
    url.searchParams.set(key, String(value));
  }

  const hasBody = options.body !== undefined;
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${options.token}`,
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    throw await toApiClientError(response);
  }

  return response;
}

export async function apiRequest<T>(
  options: ApiRequestOptions<T>,
): Promise<T> {
  const response = await send(options);
  return options.schema.parse(await response.json());
}

export async function apiRequestVoid(
  options: BaseRequestOptions,
): Promise<void> {
  await send(options);
}

async function toApiClientError(
  response: Response,
): Promise<ApiClientError> {
  let body = null;

  try {
    body = apiErrorSchema.parse(await response.json());
  } catch {
    // Non-JSON or unexpected error bodies fall back to the status message.
  }

  return new ApiClientError(response.status, body);
}
