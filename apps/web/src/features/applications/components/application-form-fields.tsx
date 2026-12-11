import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from "@rolecoast/contracts";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  emptyToNull,
  numberOrNull,
  upperOrUndefined,
  type ApplicationFormValues,
} from "../form-types";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  WORK_MODE_LABELS,
} from "../status";
import { FormField } from "./form-field";

interface ApplicationFormFieldsProps {
  register: UseFormRegister<ApplicationFormValues>;
  errors: FieldErrors<ApplicationFormValues>;
}

export function ApplicationFormFields({
  register,
  errors,
}: ApplicationFormFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id="company" label="Company" error={errors.company?.message}>
        <Input
          id="company"
          aria-invalid={Boolean(errors.company)}
          aria-describedby={errors.company ? "company-error" : undefined}
          {...register("company")}
        />
      </FormField>

      <FormField id="title" label="Job title" error={errors.title?.message}>
        <Input
          id="title"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
          {...register("title")}
        />
      </FormField>

      <FormField id="jobUrl" label="Job link" error={errors.jobUrl?.message}>
        <Input
          id="jobUrl"
          type="url"
          placeholder="https://"
          aria-invalid={Boolean(errors.jobUrl)}
          aria-describedby={errors.jobUrl ? "jobUrl-error" : undefined}
          {...register("jobUrl", { setValueAs: emptyToNull })}
        />
      </FormField>

      <FormField id="location" label="Location" error={errors.location?.message}>
        <Input
          id="location"
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? "location-error" : undefined}
          {...register("location", { setValueAs: emptyToNull })}
        />
      </FormField>

      <FormField
        id="workMode"
        label="Work mode"
        error={errors.workMode?.message}
      >
        <Select
          id="workMode"
          aria-invalid={Boolean(errors.workMode)}
          aria-describedby={errors.workMode ? "workMode-error" : undefined}
          {...register("workMode", { setValueAs: emptyToNull })}
        >
          <option value="">Not specified</option>
          {WORK_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {WORK_MODE_LABELS[mode]}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField id="source" label="Source" error={errors.source?.message}>
        <Input
          id="source"
          aria-invalid={Boolean(errors.source)}
          aria-describedby={errors.source ? "source-error" : undefined}
          {...register("source", { setValueAs: emptyToNull })}
        />
      </FormField>

      <FormField id="status" label="Status" error={errors.status?.message}>
        <Select
          id="status"
          aria-invalid={Boolean(errors.status)}
          aria-describedby={errors.status ? "status-error" : undefined}
          {...register("status")}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        id="priority"
        label="Priority"
        error={errors.priority?.message}
      >
        <Select
          id="priority"
          aria-invalid={Boolean(errors.priority)}
          aria-describedby={errors.priority ? "priority-error" : undefined}
          {...register("priority", { setValueAs: emptyToNull })}
        >
          <option value="">No priority</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        id="salaryMin"
        label="Minimum salary"
        error={errors.salaryMin?.message}
      >
        <Input
          id="salaryMin"
          type="number"
          min={0}
          inputMode="numeric"
          aria-invalid={Boolean(errors.salaryMin)}
          aria-describedby={errors.salaryMin ? "salaryMin-error" : undefined}
          {...register("salaryMin", { setValueAs: numberOrNull })}
        />
      </FormField>

      <FormField
        id="salaryMax"
        label="Maximum salary"
        error={errors.salaryMax?.message}
      >
        <Input
          id="salaryMax"
          type="number"
          min={0}
          inputMode="numeric"
          aria-invalid={Boolean(errors.salaryMax)}
          aria-describedby={errors.salaryMax ? "salaryMax-error" : undefined}
          {...register("salaryMax", { setValueAs: numberOrNull })}
        />
      </FormField>

      <FormField id="currency" label="Currency" error={errors.currency?.message}>
        <Input
          id="currency"
          maxLength={3}
          autoComplete="off"
          aria-invalid={Boolean(errors.currency)}
          aria-describedby={errors.currency ? "currency-error" : undefined}
          {...register("currency", { setValueAs: upperOrUndefined })}
        />
      </FormField>

      <FormField
        id="appliedAt"
        label="Applied on"
        error={errors.appliedAt?.message}
      >
        <Input
          id="appliedAt"
          type="date"
          aria-invalid={Boolean(errors.appliedAt)}
          aria-describedby={errors.appliedAt ? "appliedAt-error" : undefined}
          {...register("appliedAt", { setValueAs: emptyToNull })}
        />
      </FormField>

      <FormField
        id="deadlineAt"
        label="Deadline"
        error={errors.deadlineAt?.message}
      >
        <Input
          id="deadlineAt"
          type="date"
          aria-invalid={Boolean(errors.deadlineAt)}
          aria-describedby={errors.deadlineAt ? "deadlineAt-error" : undefined}
          {...register("deadlineAt", { setValueAs: emptyToNull })}
        />
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          id="jobDescription"
          label="Job description"
          error={errors.jobDescription?.message}
        >
          <Textarea
            id="jobDescription"
            rows={8}
            aria-invalid={Boolean(errors.jobDescription)}
            aria-describedby={
              errors.jobDescription ? "jobDescription-error" : undefined
            }
            {...register("jobDescription", { setValueAs: emptyToNull })}
          />
        </FormField>
      </div>
    </div>
  );
}
