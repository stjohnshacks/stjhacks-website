"use client"

import { CheckIcon, Loader2Icon } from "lucide-react"
import Link from "next/link"
import { startTransition, useActionState, useState, type ReactNode } from "react"

import { saveRegistration } from "@/app/actions/registration"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { registration } from "@/lib/content"
import {
  DIETARY,
  FIRST_GENERATION,
  GENDERS,
  GRADUATION_YEARS,
  RACE_ETHNICITY,
  HACKATHONS_ATTENDED,
  HEARD_FROM,
  initialRegistrationState,
  LEVELS_OF_STUDY,
  MAX_LENGTH,
  MIN_AGE,
  SHIRT_SIZES,
  SKILL_LEVELS,
  TEAM_STATUS,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationValues,
} from "@/lib/registration"

// The application. Answers are saved with either button: Save for later
// keeps a draft, Submit saves and sends it in (the server checks the
// required answers). The form isn't cleared after saving, so nothing typed is
// lost if something needs fixing.
export function RegistrationForm({
  initial,
  email,
  hasResume,
}: {
  initial: RegistrationValues
  email: string
  hasResume: boolean
}) {
  const [state, dispatch, pending] = useActionState(saveRegistration, initialRegistrationState)
  const [intent, setIntent] = useState<"save" | "submit">("save")
  const errors: RegistrationErrors = state.status === "error" ? state.errors : {}

  // Shared props for each question: its name, starting answer and error.
  const field = (name: RegistrationField) => ({ name, error: errors[name] })

  return (
    <form
      action={dispatch}
      onSubmit={(event) => {
        // Submit through a transition ourselves, so React doesn't reset the
        // form afterwards. The clicked button says save or submit.
        event.preventDefault()
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
        const formData = new FormData(event.currentTarget, submitter)
        setIntent(formData.get("intent") === "submit" ? "submit" : "save")
        startTransition(() => dispatch(formData))
      }}
    >
      <FieldGroup>
        <FieldSet>
          <FieldLegend>About you</FieldLegend>
          <FieldGroup>
            <TextField {...field("full_name")} label="Full name" defaultValue={initial.full_name} autoComplete="name" required />
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" value={email} readOnly disabled />
              <FieldDescription>From your account. We&apos;ll send updates here.</FieldDescription>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField {...field("phone")} label="Phone number" type="tel" defaultValue={initial.phone} autoComplete="tel" required />
              <TextField
                {...field("age")}
                label="Age on March 13, 2027"
                description={`You must be ${MIN_AGE} or older to attend.`}
                type="number"
                min={MIN_AGE}
                max={100}
                inputMode="numeric"
                defaultValue={initial.age}
                required
              />
            </div>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>School</FieldLegend>
          <FieldGroup>
            <TextField
              {...field("school")}
              label="School"
              placeholder="St. John's University"
              defaultValue={initial.school}
              autoComplete="organization"
              required
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField {...field("level_of_study")} label="Level of study" options={LEVELS_OF_STUDY} defaultValue={initial.level_of_study} required />
              <SelectField {...field("graduation_year")} label="Graduation year" options={GRADUATION_YEARS} defaultValue={initial.graduation_year} required />
            </div>
            <TextField {...field("major")} label="Major" placeholder="Computer Science" defaultValue={initial.major} required />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Experience</FieldLegend>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField {...field("hackathons_attended")} label="Hackathons you've been to" options={HACKATHONS_ATTENDED} defaultValue={initial.hackathons_attended} required />
              <SelectField {...field("skill_level")} label="Coding experience" options={SKILL_LEVELS} defaultValue={initial.skill_level} required />
            </div>
            <SelectField {...field("team_status")} label="Team" options={TEAM_STATUS} defaultValue={initial.team_status} required />
            <Field data-invalid={!!errors.interests || undefined}>
              <FieldLabel htmlFor="interests">What do you want to build or learn? *</FieldLabel>
              <Textarea
                id="interests"
                name="interests"
                rows={4}
                maxLength={MAX_LENGTH.interests}
                defaultValue={initial.interests}
                aria-invalid={!!errors.interests || undefined}
                required
              />
              <FieldDescription>A few sentences is plenty. There&apos;s no wrong answer.</FieldDescription>
              {errors.interests && <FieldError>{errors.interests}</FieldError>}
            </Field>
            <SelectField {...field("heard_from")} label="How did you hear about us?" options={HEARD_FROM} defaultValue={initial.heard_from} />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Links and résumé</FieldLegend>
          <FieldDescription>All optional.</FieldDescription>
          <FieldGroup>
            {/* Plain text, not type="url", so "github.com/you" is fine: the server adds https://. */}
            <TextField {...field("github_url")} label="GitHub" inputMode="url" placeholder="github.com/you" defaultValue={initial.github_url} />
            <TextField {...field("linkedin_url")} label="LinkedIn" inputMode="url" placeholder="linkedin.com/in/you" defaultValue={initial.linkedin_url} />
            <TextField {...field("portfolio_url")} label="Website or portfolio" inputMode="url" placeholder="yoursite.com" defaultValue={initial.portfolio_url} />
            <Field data-invalid={!!errors.resume || undefined}>
              <FieldLabel htmlFor="resume">Résumé (PDF, up to 2 MB)</FieldLabel>
              <Input id="resume" name="resume" type="file" accept="application/pdf,.pdf" aria-invalid={!!errors.resume || undefined} />
              {hasResume && (
                <FieldDescription className="flex items-center gap-1.5">
                  <CheckIcon className="size-4 text-green-400" aria-hidden="true" />
                  We have your résumé. Upload a new one to replace it.
                </FieldDescription>
              )}
              {errors.resume && <FieldError>{errors.resume}</FieldError>}
            </Field>
            <CheckboxField name="share_resume_with_sponsors" defaultChecked={initial.share_resume_with_sponsors}>
              Share my résumé, name, email, school and links with St. John&apos;s Hacks sponsors so they can contact me about jobs
              and internships.
            </CheckboxField>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>At the event</FieldLegend>
          <FieldGroup>
            <SelectField {...field("shirt_size")} label="T-shirt size (unisex)" options={SHIRT_SIZES} defaultValue={initial.shirt_size} required />
            <CheckboxGroup
              name="dietary_restrictions"
              legend="Dietary needs"
              options={DIETARY}
              checked={initial.dietary_restrictions}
              columns="grid-cols-2 sm:grid-cols-3"
            />
            <TextField
              {...field("dietary_other")}
              label="Anything else we should know about food?"
              placeholder="Allergies, other needs"
              defaultValue={initial.dietary_other}
            />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>About our community</FieldLegend>
          <FieldDescription>{registration.demographicsNote}</FieldDescription>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField {...field("gender")} label="Gender" options={GENDERS} defaultValue={initial.gender} />
              <SelectField
                {...field("first_generation")}
                label="First in your family to go to college?"
                options={FIRST_GENERATION}
                defaultValue={initial.first_generation}
              />
            </div>
            <CheckboxGroup
              name="race_ethnicity"
              legend="Race or ethnicity (pick all that apply)"
              options={RACE_ETHNICITY}
              checked={initial.race_ethnicity}
              columns="sm:grid-cols-2"
            />
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend>Agreements</FieldLegend>
          <FieldGroup>
            <CheckboxField name="agreed_code_of_conduct" defaultChecked={initial.agreed_code_of_conduct} error={errors.agreed_code_of_conduct} required>
              I&apos;ve read and agree to the{" "}
              <Link href="/code-of-conduct" target="_blank" className="underline underline-offset-4">
                St. John&apos;s Hacks Code of Conduct
              </Link>
              . *
            </CheckboxField>
            <CheckboxField name="agreed_media_release" defaultChecked={initial.agreed_media_release} error={errors.agreed_media_release} required>
              I understand photos and video will be taken at the event and may be used to share and promote St. John&apos;s
              Hacks. *
            </CheckboxField>
            <FieldDescription>
              See how we handle your information in our{" "}
              <Link href="/privacy" target="_blank">
                Privacy Policy
              </Link>
              .
            </FieldDescription>
          </FieldGroup>
        </FieldSet>

        <Field>
          {state.status !== "idle" && (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className={
                state.status === "error"
                  ? "rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-signal"
                  : "rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-300"
              }
            >
              {state.message}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="submit" name="intent" value="save" variant="outline" formNoValidate disabled={pending}>
              {pending && intent === "save" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
              Save for later
            </Button>
            <Button type="submit" name="intent" value="submit" disabled={pending}>
              {pending && intent === "submit" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
              Submit application
            </Button>
          </div>
          <FieldDescription className="text-right">You can&apos;t change your answers after you submit.</FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}

/** A one-line text question, with an optional hint under it. */
function TextField({
  name,
  label,
  description,
  error,
  required,
  ...input
}: {
  name: RegistrationField
  label: string
  description?: string
  error?: string
} & Omit<React.ComponentProps<"input">, "name">) {
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>
        {label}
        {required && " *"}
      </FieldLabel>
      <Input
        id={name}
        name={name}
        maxLength={MAX_LENGTH[name as keyof RegistrationValues]}
        aria-invalid={!!error || undefined}
        required={required}
        {...input}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

/**
 * A pick-one question, as shadcn's Select: a styled dropdown that opens a
 * menu in the site's colors (a plain <select> opens the system's own white
 * menu). It sends its value with the form under `name`, like a <select>.
 */
function SelectField({
  name,
  label,
  options,
  defaultValue,
  error,
  required,
}: {
  name: RegistrationField
  label: string
  options: readonly string[]
  defaultValue: string
  error?: string
  required?: boolean
}) {
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>
        {label}
        {required && " *"}
      </FieldLabel>
      <Select id={name} name={name} defaultValue={defaultValue || null} required={required}>
        <SelectTrigger aria-invalid={!!error || undefined} className="w-full">
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        {/* Opens below the field, the width of the field. */}
        <SelectContent alignItemWithTrigger={false}>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

/** A pick-all-that-apply question: a grid of checkboxes sharing one name. */
function CheckboxGroup({
  name,
  legend,
  options,
  checked,
  columns,
}: {
  name: "dietary_restrictions" | "race_ethnicity"
  legend: string
  options: readonly string[]
  checked: string[]
  columns: string
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{legend}</FieldLegend>
      <div className={`grid gap-x-4 gap-y-2 ${columns}`}>
        {options.map((option) => (
          <label key={option} className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value={option}
              defaultChecked={checked.includes(option)}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            {option}
          </label>
        ))}
      </div>
    </FieldSet>
  )
}

/** A yes/no question, as a checkbox with its label beside it. */
function CheckboxField({
  name,
  defaultChecked,
  error,
  required,
  children,
}: {
  name: RegistrationField
  defaultChecked: boolean
  error?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <Field data-invalid={!!error || undefined}>
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          required={required}
          aria-invalid={!!error || undefined}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span>{children}</span>
      </label>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
