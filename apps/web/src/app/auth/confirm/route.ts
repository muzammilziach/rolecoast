import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/safe-redirect";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const OTP_TYPES = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const;

type OtpType = (typeof OTP_TYPES)[number];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const defaultNext = type === "recovery" ? "/reset/update" : "/dashboard";
  const next = safeNextPath(searchParams.get("next"), defaultNext);

  const supabase = await createServerSupabaseClient();
  let failed = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failed = Boolean(error);
  } else if (
    tokenHash &&
    type &&
    OTP_TYPES.includes(type as OtpType)
  ) {
    const { error } = await supabase.auth.verifyOtp({
      type: type as OtpType,
      token_hash: tokenHash,
    });
    failed = Boolean(error);
  } else {
    failed = true;
  }

  const response = NextResponse.redirect(
    new URL(failed ? "/login?error=link-invalid" : next, origin),
  );
  response.headers.set("Cache-Control", "no-store");

  return response;
}
