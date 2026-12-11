import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetUpdateForm } from "@/features/auth/components/reset-update-form";
import { getOptionalUser } from "@/features/auth/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Choose a new password",
};

export default async function ResetUpdatePage() {
  await connection();
  const user = await getOptionalUser();

  if (!user) {
    redirect("/login?error=link-invalid");
  }

  return (
    <AuthCard
      title="Choose a new password"
      description={
        user.email
          ? `Update the password for ${user.email}.`
          : "Update your password."
      }
    >
      <ResetUpdateForm />
    </AuthCard>
  );
}
