import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";

let client: SupabaseClient | undefined;

export function getBrowserSupabaseClient(): SupabaseClient {
  if (!client) {
    const { url, publishableKey } = getSupabaseConfig();
    client = createBrowserClient(url, publishableKey);
  }

  return client;
}
