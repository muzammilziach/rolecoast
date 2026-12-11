"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestPasswordReset } from "../api";
import { authErrorMessage } from "../messages";
import { resetRequestSchema, type ResetRequestValues } from "../schemas";
import { FormError } from "./form-error";
import { FormField } from "./form-field";

export function ResetForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetRequestValues>({
    resolver: zodResolver(resetRequestSchema),
    mode: "onTouched",
  });

  async function onSubmit(values: ResetRequestValues) {
    setFormError(null);
    const { error } = await requestPasswordReset(
      values.email,
      `${window.location.origin}/auth/confirm?next=/reset/update`,
    );

    if (error) {
      setFormError(authErrorMessage(error));
      return;
    }

    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-4 text-sm">
        <p>
          If an account exists for that email, a reset link is on its way. Open
          it in this browser to choose a new password.
        </p>
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormError message={formError} />

      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
