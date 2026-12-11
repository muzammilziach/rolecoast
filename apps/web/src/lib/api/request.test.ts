import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiClientError } from "./errors";
import { apiRequest, apiRequestVoid } from "./request";

const schema = z.object({ ok: z.boolean() });
const fetchMock = vi.fn();

beforeEach(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3001/api/v1";
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.NEXT_PUBLIC_API_URL;
});

describe("apiRequest", () => {
  it("attaches the bearer token and serializes query values", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const result = await apiRequest({
      token: "token-1",
      path: "/applications",
      schema,
      query: { page: 1, sort: "updated_desc", empty: "", missing: undefined },
    });

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(
      "http://localhost:3001/api/v1/applications?page=1&sort=updated_desc",
    );
    expect(init).toMatchObject({
      method: "GET",
      headers: { Authorization: "Bearer token-1" },
      cache: "no-store",
    });
    expect(init.body).toBeUndefined();
  });

  it("sends JSON bodies with a content type", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    await apiRequest({
      token: "token-1",
      path: "/applications",
      method: "POST",
      body: { company: "Acme" },
      schema,
    });

    const init = fetchMock.mock.calls[0][1];
    expect(init.headers).toMatchObject({
      Authorization: "Bearer token-1",
      "Content-Type": "application/json",
    });
    expect(init.body).toBe(JSON.stringify({ company: "Acme" }));
  });

  it("maps error responses to ApiClientError", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          statusCode: 400,
          code: "VALIDATION_FAILED",
          message: "Check the form",
          errors: [{ field: "company", message: "Required" }],
        }),
        { status: 400 },
      ),
    );

    const error = await apiRequest({
      token: "token-1",
      path: "/applications",
      schema,
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiClientError);
    expect(error).toMatchObject({
      status: 400,
      code: "VALIDATION_FAILED",
      errors: [{ field: "company", message: "Required" }],
    });
  });

  it("returns undefined for a 204 response", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(
      apiRequestVoid({
        token: "token-1",
        path: "/applications/1",
        method: "DELETE",
      }),
    ).resolves.toBeUndefined();
  });
});
