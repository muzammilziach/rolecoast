import { getBrowserSupabaseClient } from "@/lib/supabase/browser";
import { createApiClient, type ApiClient } from "./client";
import { getBrowserApiBaseUrl } from "./config";

export async function getBrowserApi(): Promise<ApiClient> {
  const supabase = getBrowserSupabaseClient();
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;

  if (!accessToken) {
    throw new Error("Your session has expired. Sign in again.");
  }

  return createApiClient(accessToken, getBrowserApiBaseUrl());
}
