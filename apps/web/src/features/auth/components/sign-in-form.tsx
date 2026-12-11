"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { safeNextPath } from "@/lib/safe-redirect";
import { signInWithPassword } from "../api";
import { authErrorMessage } from "../messages";
import { signInSchema, type SignInValues } from "../schemas";
import { FormError } from "./form-error";
import { FormField } from "./form-field";

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",
  });

  async function onSubmit(values: SignInValues) {
    setFormError(null);
    const { error } = await signInWithPassword(values.email, values.password);

    if (error) {
      setFormError(authErrorMessage(error));
      return;
    }

    router.replace(safeNextPath(next));
    router.refresh();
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

      <FormField
        id="password"
        label="Password"
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>

      <div className="flex justify-between text-sm">
        <Link
          href="/reset"
          className="underline-offset-4 hover:underline"
        >
          Forgot password?
        </Link>
        <Link
          href="/signup"
          className="underline-offset-4 hover:underline"
        >
          Create account
        </Link>
      </div>
    </form>
  );
}
