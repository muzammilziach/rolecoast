import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createApiClient, type ApiClient } from "./client";

export async function getServerApi(): Promise<ApiClient> {
  const supabase = await createServerSupabaseClient();

  // Protect with claims; only then read the token for the API request.
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) redirect("/login");

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) redirect("/login");

  return createApiClient(accessToken);
}
