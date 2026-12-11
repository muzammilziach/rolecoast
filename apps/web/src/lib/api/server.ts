import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createApiClient, type ApiClient } from "./client";

async function getServerApiBaseUrl(): Promise<string> {
  const internal = process.env.API_INTERNAL_URL;
  if (internal) return `${internal.replace(/\/+$/, "")}/api/v1`;

  const publicUrl = process.env.NEXT_PUBLIC_API_URL;
  if (publicUrl?.startsWith("http")) {
    return publicUrl.replace(/\/+$/, "");
  }

  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";

  if (!host) {
    throw new Error("The API base URL is not configured.");
  }

  return `${protocol}://${host}/api/v1`;
}

export async function getServerApi(): Promise<ApiClient> {
  const supabase = await createServerSupabaseClient();

  // Protect with claims; only then read the token for the API request.
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) redirect("/login");

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) redirect("/login");

  return createApiClient(accessToken, await getServerApiBaseUrl());
}
