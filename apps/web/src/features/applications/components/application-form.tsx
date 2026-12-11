"use client";

import type { Application, CreateApplication } from "@rolecoast/contracts";
import { createApplicationSchema } from "@rolecoast/contracts";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { getBrowserApi } from "@/lib/api/browser";
import { ApiClientError, apiErrorMessage } from "@/lib/api/errors";
import {
  toApplicationFormValues,
  type ApplicationFormValues,
} from "../form-types";
import { ApplicationFormFields } from "./application-form-fields";
import { FormError } from "./form-error";

interface ApplicationFormProps {
  mode: "create" | "edit";
  application?: Application;
}

export function ApplicationForm({ mode, application }: ApplicationFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues, unknown, CreateApplication>({
    resolver: zodResolver(createApplicationSchema),
    defaultValues: toApplicationFormValues(application),
    mode: "onTouched",
  });

  async function onSubmit(values: CreateApplication) {
    setFormError(null);

    try {
      const api = await getBrowserApi();
      const saved =
        mode === "create"
          ? await api.createApplication(values)
          : await api.updateApplication(application!.id, values);

      router.push(`/applications/${saved.id}`);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.errors.length > 0) {
        for (const fieldError of caught.errors) {
          setError(fieldError.field as keyof ApplicationFormValues, {
            message: fieldError.message,
          });
        }
        setFormError("Check the highlighted fields.");
        return;
      }

      setFormError(apiErrorMessage(caught));
    }
  }

  const cancelHref =
    mode === "edit" && application
      ? `/applications/${application.id}`
      : "/applications";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <FormError message={formError} />
      <ApplicationFormFields register={register} errors={errors} />

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving…"
            : mode === "create"
              ? "Create application"
              : "Save changes"}
        </Button>
        <Link
          href={cancelHref}
          className="text-sm underline-offset-4 hover:underline"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
