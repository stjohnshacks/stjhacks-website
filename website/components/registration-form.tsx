"use client"

import { Combobox } from "@base-ui/react/combobox"
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, FileUpIcon, Loader2Icon } from "lucide-react"
import Link from "next/link"
import {
  createContext,
  Fragment,
  startTransition,
  useActionState,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { saveRegistration } from "@/app/actions/registration"
import { ApplicationSummary } from "@/components/application-summary"
import { Required } from "@/components/auth-parts"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { registration } from "@/lib/content"
import {
  DIETARY,
  DIETARY_NONE,
  GENDER_SELF_DESCRIBE,
  GENDERS,
  HIGHEST_EDUCATION,
  PRONOUNS,
  PRONOUNS_OTHER,
  RACE_NONE,
  RACE_OTHER,
  SEXUAL_ORIENTATIONS,
  UNDERREPRESENTED,
  AGES,
  ATTENDED_BEFORE,
  checkRegistration,
  countWords,
  LONG_ANSWERS,
  WORD_LIMIT,
  COUNTRIES,
  readRegistration,
  GRADUATION_YEARS,
  RACE_ETHNICITY,
  initialRegistrationState,
  HAS_TEAM,
  HEARD_FROM,
  LEVELS_OF_STUDY,
  MAJOR_OTHER,
  MAJORS,
  MAX_LENGTH,
  SLEEPING_PLANS,
  TEAM_SIZE,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationFormState,
  type RegistrationValues,
} from "@/lib/registration"
import { resumeProblem, uploadResume, type SupabaseBrowserEnv } from "@/lib/resume-upload"
import { cn } from "@/lib/utils"

// The five steps, and the questions on each (to open the step with a problem
// when the server sends errors back). Keep in step with the sections below,
// and with the summary on the dashboard (components/hacker-dashboard.tsx).
const STEPS: { title: string; fields: RegistrationField[] }[] = [
  { title: "About you", fields: ["first_name", "last_name", "phone", "age", "country"] },
  { title: "School", fields: ["school", "school_location", "level_of_study", "graduation_year", "major"] },
  {
    title: "Resume and logistics",
    fields: [
      "resume",
      "linkedin_url",
      "github_url",
      "website_url",
      "portfolio_url",
      "share_resume_with_sponsors",
      "dietary_restrictions",
      "dietary_other",
      "sleeping_plans",
      "attended_before",
      "has_team",
      "team_members",
    ],
  },
  {
    title: "Short answers",
    fields: [
      "why_attend",
      "proud_project",
      "heard_from",
      "anything_else",
    ],
  },
  {
    title: "Final questions",
    fields: [
      "gender",
      "pronouns",
      "race_ethnicity",
      "race_other",
      "underrepresented",
      "sexual_orientation",
      "highest_education",
      "agreed_media_release",
      "mlh_code_of_conduct",
      "mlh_share_info",
      "mlh_emails",
    ],
  },
]
const LAST = STEPS.length - 1

/** The step with the resume upload. */
const RESUME_STEP = STEPS.findIndex((s) => s.fields.includes("resume"))

/**
 * A step's required questions that are blank (or answers that don't make
 * sense). The resume is required too: `hasResume` is whether one is on file
 * or picked.
 */
function unfinished(index: number, values: RegistrationValues, hasResume: boolean): RegistrationErrors {
  const problems: RegistrationErrors = checkRegistration(values, { submitting: true })
  if (!hasResume) problems.resume = "Upload your resume as a PDF."
  return Object.fromEntries(
    Object.entries(problems).filter(([name]) => STEPS[index].fields.includes(name as RegistrationField)),
  )
}

/** Which steps have every required question answered. */
function completeSteps(values: RegistrationValues, hasResume: boolean) {
  return STEPS.map((_, i) => Object.keys(unfinished(i, values, hasResume)).length === 0)
}

/** The first step with something unfinished (the last step if all before it are done). */
function firstUnfinished(values: RegistrationValues, hasResume: boolean) {
  for (let i = 0; i < LAST; i++) {
    if (Object.keys(unfinished(i, values, hasResume)).length > 0) return i
  }
  return LAST
}

type Intent = "save" | "next" | "review" | "submit"

// Lets the dropdowns report a change (they don't fire the form's onChange).
const ChangedContext = createContext<() => void>(() => {})

// The application, in five steps shown one at a time. Every question stays in
// the one form (the other steps are just hidden), so each save sends all the
// answers. Next saves the draft and moves on; Save draft saves and stays;
// Submit, on the last step, saves and sends it in (the server checks the
// required answers, and the form opens the first step with a problem). The
// form isn't cleared after saving, so nothing typed is lost.
export function RegistrationForm({
  initial,
  email,
  hasResume,
  hasDraft,
  userId,
  supabase,
}: {
  initial: RegistrationValues
  email: string
  hasResume: boolean
  /** They have a saved draft already (the form starts as "Draft saved"). */
  hasDraft: boolean
  /** Their user id, for the resume's place in storage. */
  userId: string
  /** Supabase's public settings, for uploading the resume from the browser. */
  supabase: SupabaseBrowserEnv
}) {
  const [step, setStep] = useState(0)
  // Whether everything on the form is saved. Any change makes it false; a
  // save makes it true again, unless they changed something while it saved.
  const [saved, setSaved] = useState(hasDraft)
  const changes = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  const [resumeOnFile, setResumeOnFile] = useState(hasResume)
  // The same, for code that runs after an await or outside a render.
  const resumeOnFileRef = useRef(hasResume)
  const resumeRef = useRef<HTMLInputElement>(null)
  // The name of a resume picked but not uploaded yet (shown in the drop area).
  const [pickedResume, setPickedResume] = useState<string | null>(null)
  // A resume is on file, or one is picked and will upload on the next save.
  const hasResumeNow = () => resumeOnFileRef.current || (resumeRef.current?.files?.length ?? 0) > 0

  // Which steps are complete, for the check marks on the step circles. Worked
  // out again from the form's answers after every change.
  const [complete, setComplete] = useState(() => completeSteps(initial, hasResume))
  const markChanged = useCallback(() => {
    changes.current += 1
    setSaved(false)
    // After the change has rendered: a dropdown's answer reaches its hidden
    // input on the next render.
    requestAnimationFrame(() => {
      if (formRef.current) setComplete(completeSteps(readRegistration(new FormData(formRef.current)), hasResumeNow()))
    })
  }, [])
  const [intent, setIntent] = useState<Intent>("save")

  // The furthest step unlocked: each step opens once every required question
  // before it is answered. A returning draft starts at its first unfinished step.
  const [reached, setReached] = useState(() => firstUnfinished(initial, hasResume))

  // The step as of now, for the save handler below (which runs after an await).
  const stepRef = useRef(0)
  // Reviewing: every answer on one page before submitting (the steps are
  // hidden, but still in the form, so Submit sends them all).
  const [reviewing, setReviewing] = useState(false)
  const [reviewValues, setReviewValues] = useState<RegistrationValues>(initial)
  const goTo = (next: number) => {
    stepRef.current = next
    setReviewing(false)
    setStep(next)
    setReached((r) => Math.max(r, next))
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }))
  }

  const [state, dispatch, pending] = useActionState(
    async (previous: RegistrationFormState, formData: FormData): Promise<RegistrationFormState> => {
      const changesAtSave = changes.current

      // A newly picked resume goes straight to storage from here (not
      // through the site, so it can be up to 5 MB), then the save tells the
      // server it's there. The picker clears once it's up, so later saves
      // don't send it again.
      const picked = resumeRef.current?.files?.[0]
      if (picked) {
        const problem = resumeProblem(picked) ?? (await uploadResume(supabase, userId, picked))
        if (problem) {
          if (stepRef.current !== RESUME_STEP) goTo(RESUME_STEP)
          return { status: "error", message: problem, errors: { resume: problem } }
        }
        if (resumeRef.current) resumeRef.current.value = ""
        setPickedResume(null)
        setResumeOnFile(true)
        resumeOnFileRef.current = true
        formData.set("resume_uploaded", "1")
      }

      const result = await saveRegistration(previous, formData)
      const didSave = result.status === "saved" || (result.status === "error" && result.saved)
      if (didSave && changes.current === changesAtSave) setSaved(true)
      if (result.status === "saved") {
        if (formData.get("intent") === "next") {
          // Saved either way, but the next step stays locked until this
          // one's required questions are answered.
          const missing = unfinished(stepRef.current, readRegistration(formData), resumeOnFileRef.current)
          if (Object.keys(missing).length > 0) {
            return {
              status: "error",
              message: "Fill in the required questions on this step to continue.",
              errors: missing,
              saved: true,
            }
          }
          goTo(Math.min(stepRef.current + 1, LAST))
        }
        if (formData.get("intent") === "review") {
          // Only once everything required is answered: otherwise, to the
          // first step with something missing.
          const values = readRegistration(formData)
          const first = STEPS.findIndex((_, i) => Object.keys(unfinished(i, values, resumeOnFileRef.current)).length > 0)
          if (first !== -1) {
            if (first !== stepRef.current) goTo(first)
            return {
              status: "error",
              message: "Fill in the required questions to review your application.",
              errors: unfinished(first, values, resumeOnFileRef.current),
              saved: true,
            }
          }
          setReviewValues(values)
          setReviewing(true)
          requestAnimationFrame(() => formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }))
        }
      } else if (result.status === "error") {
        const first = STEPS.findIndex((s) => s.fields.some((name) => result.errors[name]))
        if (first !== -1 && first !== stepRef.current) goTo(first)
      }
      return result
    },
    initialRegistrationState,
  )
  const errors: RegistrationErrors = state.status === "error" ? state.errors : {}
  // Saves show only in the status beside Save draft; problems show above the buttons.

  // Shared props for each question: its name, starting answer and error.
  const field = (name: RegistrationField) => ({ name, error: errors[name] })

  return (
    <form
      ref={formRef}
      action={dispatch}
      // The server checks the answers: the browser's own checks can't reach
      // questions on hidden steps.
      noValidate
      className="scroll-mt-24"
      // Typing, ticking a box or picking a file: no longer saved.
      onChange={markChanged}
      onSubmit={(event) => {
        // Submit through a transition ourselves, so React doesn't reset the
        // form afterwards. The clicked button says save, next or submit.
        event.preventDefault()
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
        const formData = new FormData(event.currentTarget, submitter)
        const clicked = formData.get("intent")
        setIntent(clicked === "submit" || clicked === "next" || clicked === "review" ? clicked : "save")
        startTransition(() => dispatch(formData))
      }}
    >
      <ChangedContext value={markChanged}>
        <FieldGroup>
          {/* The current step's name, big, above the progress bars. */}
          <div className="flex flex-col gap-5">
            <h1 className="font-display text-6xl leading-[0.9] tracking-tight text-primary uppercase sm:text-7xl">
              {reviewing ? "Review" : STEPS[step].title}
            </h1>
            <StepIndicator
              step={step}
              reached={reached}
              // Done: complete and moved past (the last step, once complete).
              done={complete.map((ok, i) => ok && (i < reached || i === LAST))}
              onPick={goTo}
            />
          </div>

          {/* 1. About you */}
          <Step index={0} current={reviewing ? -1 : step}>
            {/* Name and contact, in one outlined box. */}
            <FieldBox>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  {...field("first_name")}
                  label="First name"
                  defaultValue={initial.first_name}
                  autoComplete="given-name"
                  required
                />
                <TextField
                  {...field("last_name")}
                  label="Last name"
                  defaultValue={initial.last_name}
                  autoComplete="family-name"
                  required
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input id="email" value={email} readOnly disabled />
                  <FieldDescription>From your account. We&apos;ll send updates here.</FieldDescription>
                </Field>
                <TextField {...field("phone")} label="Phone number" type="tel" defaultValue={initial.phone} autoComplete="tel" required />
              </div>
            </FieldBox>
            {/* Age and country, in a second box. */}
            <FieldBox>
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  {...field("age")}
                  label="Age"
                  description="Your age on March 13, 2027, the first day of St. John's Hacks."
                  options={AGES}
                  defaultValue={initial.age}
                  required
                />
                <SelectField
                  {...field("country")}
                  label="Country of residence"
                  options={COUNTRIES}
                  defaultValue={initial.country}
                  required
                />
              </div>
            </FieldBox>
          </Step>

          {/* 2. School */}
          <Step index={1} current={reviewing ? -1 : step}>
            <FieldBox>
              <SchoolField defaultValue={initial.school} error={errors.school} required />
              <TextField
                {...field("school_location")}
                label="Where is your school? (city / state / country)"
                placeholder="Queens, New York, United States"
                defaultValue={initial.school_location}
                required
              />
            </FieldBox>
            <FieldBox>
              <SelectField {...field("graduation_year")} label="Graduation year" options={GRADUATION_YEARS} defaultValue={initial.graduation_year} required />
            </FieldBox>
            <FieldBox>
              <SelectField {...field("level_of_study")} label="Level of study" options={LEVELS_OF_STUDY} defaultValue={initial.level_of_study} required />
              <MajorField defaultValue={initial.major} error={errors.major} />
            </FieldBox>
          </Step>

          {/* 3. Resume and logistics */}
          <Step index={2} current={reviewing ? -1 : step}>
            {/* Required: one on file, or picked here (it uploads on the next save). */}
            <FieldBox>
              <Field data-invalid={!!errors.resume || undefined}>
                <FieldLabel htmlFor="resume">
                  Resume <Required />
                </FieldLabel>
                <ResumeDrop inputRef={resumeRef} picked={pickedResume} onPick={setPickedResume} error={!!errors.resume} />
                {resumeOnFile && (
                  <FieldDescription className="flex items-center gap-1.5">
                    <CheckIcon className="size-4 text-green-400" aria-hidden="true" />
                    We have your resume. Upload a new one to replace it.
                  </FieldDescription>
                )}
                {errors.resume && <FieldError>{errors.resume}</FieldError>}
              </Field>
            </FieldBox>
            {/* Links, in their own box: LinkedIn and GitHub, then personal
                website and portfolio (side by side on larger screens). Plain
                text, not type="url", so "github.com/you" is fine: the server
                adds https://. */}
            <FieldBox>
              <p className="text-sm text-muted-foreground">
                Links can make for a stronger application and open up potential job opportunities.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField {...field("linkedin_url")} optional label="LinkedIn" inputMode="url" placeholder="linkedin.com/in/you" defaultValue={initial.linkedin_url} />
                <TextField {...field("github_url")} optional label="GitHub" inputMode="url" placeholder="github.com/you" defaultValue={initial.github_url} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField {...field("website_url")} optional label="Personal website" inputMode="url" placeholder="yoursite.com" defaultValue={initial.website_url} />
                <TextField {...field("portfolio_url")} optional label="Portfolio" inputMode="url" placeholder="behance.net/you" defaultValue={initial.portfolio_url} />
              </div>
            </FieldBox>
            {/* Food, in its own box: pick any, then details (like what the allergy is). */}
            <FieldBox>
              <DietaryField
                checked={initial.dietary_restrictions}
                otherDefault={initial.dietary_other}
                otherError={errors.dietary_other}
              />
            </FieldBox>
            <FieldBox>
              <RadioField
                name="sleeping_plans"
                legend="Do you plan to sleep at the venue, or will you sleep elsewhere?"
                options={SLEEPING_PLANS}
                defaultValue={initial.sleeping_plans}
                error={errors.sleeping_plans}
                optional
              />
            </FieldBox>
            <FieldBox>
              <RadioField
                name="attended_before"
                legend="Have you attended St. John's Hacks before?"
                options={ATTENDED_BEFORE}
                defaultValue={initial.attended_before}
                error={errors.attended_before}
                optional
              />
            </FieldBox>
            <FieldBox>
              <TeamField
                hasTeamDefault={initial.has_team}
                membersDefault={initial.team_members}
                hasTeamError={errors.has_team}
                membersError={errors.team_members}
              />
            </FieldBox>
          </Step>

          {/* 4. Short answers */}
          <Step index={3} current={reviewing ? -1 : step}>
            <FieldBox>
              <LongAnswerField
                name="why_attend"
                label="Why do you want to attend St. John's Hacks?"
                defaultValue={initial.why_attend}
                error={errors.why_attend}
                required
                tall
              />
            </FieldBox>
            <FieldBox>
              <LongAnswerField
                name="proud_project"
                label="What's the coolest thing you've built or worked on, and why are you proud of it?"
                hint="Name the project, say what you personally did, and add one detail you're proud of. Class projects count."
                defaultValue={initial.proud_project}
                error={errors.proud_project}
                optional
                tall
              />
            </FieldBox>
            {/* Two more optional questions, each in its own box, side by side
                on larger screens (stacked on phones). */}
            <div className="grid gap-5 sm:grid-cols-2">
              <FieldBox>
                <SelectField {...field("heard_from")} label="How did you hear about St. John's Hacks? (optional)" options={HEARD_FROM} defaultValue={initial.heard_from} />
              </FieldBox>
              <FieldBox>
                <LongAnswerField
                  name="anything_else"
                  label="Anything else you'd like us to know?"
                  defaultValue={initial.anything_else}
                  error={errors.anything_else}
                  optional
                />
              </FieldBox>
            </div>
          </Step>

          {/* 5. Final questions */}
          <Step index={4} current={reviewing ? -1 : step}>

            {/* About you: optional demographics (MLH's standard questions),
                each in its own box. */}
            <FieldSet>
              <FieldLegend variant="label">
                About you <span className="font-normal text-muted-foreground">(all optional)</span>
              </FieldLegend>
              <FieldDescription>{registration.demographicsNote}</FieldDescription>
              <FieldGroup>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FieldBox>
                    <RadioWithOtherField
                      name="gender"
                      legend="Gender"
                      options={GENDERS}
                      otherOption={GENDER_SELF_DESCRIBE}
                      otherLabel="Your gender"
                      otherPlaceholder="How you describe your gender"
                      defaultValue={initial.gender}
                      error={errors.gender}
                      optional
                    />
                  </FieldBox>
                  <FieldBox>
                    <RadioWithOtherField
                      name="pronouns"
                      legend="Pronouns"
                      options={PRONOUNS}
                      otherOption={PRONOUNS_OTHER}
                      otherLabel="Your pronouns"
                      otherPlaceholder="Your pronouns"
                      defaultValue={initial.pronouns}
                      error={errors.pronouns}
                      optional
                    />
                  </FieldBox>
                </div>
                <FieldBox>
                  <ChipsField
                    name="race_ethnicity"
                    legend="Race / ethnicity"
                    options={RACE_ETHNICITY}
                    checked={initial.race_ethnicity}
                    alone={RACE_NONE}
                    optional
                    columns
                    detail={{
                      name: "race_other",
                      label: "Your race / ethnicity",
                      placeholder: "How you describe your race or ethnicity",
                      defaultValue: initial.race_other,
                      error: errors.race_other,
                      showWhen: (picked) => picked.has(RACE_OTHER),
                    }}
                  />
                </FieldBox>
                <FieldBox>
                  <RadioField
                    name="underrepresented"
                    legend="Do you identify as part of an underrepresented group in the technology industry?"
                    options={UNDERREPRESENTED}
                    defaultValue={initial.underrepresented}
                    error={errors.underrepresented}
                    optional
                  />
                </FieldBox>
                <FieldBox>
                  <RadioField
                    name="sexual_orientation"
                    legend="Do you consider yourself to be any of the following?"
                    options={SEXUAL_ORIENTATIONS}
                    defaultValue={initial.sexual_orientation}
                    error={errors.sexual_orientation}
                    optional
                  />
                </FieldBox>
                <FieldBox>
                  <SelectField
                    {...field("highest_education")}
                    label="What is the highest level of formal education that you have completed? (optional)"
                    options={HIGHEST_EDUCATION}
                    defaultValue={initial.highest_education}
                  />
                </FieldBox>
              </FieldGroup>
            </FieldSet>

            <FieldBox>
              <FieldSet>
                <FieldLegend variant="label">St. John&apos;s agreements</FieldLegend>
                <FieldGroup>
                  <CheckboxField name="agreed_media_release" defaultChecked={initial.agreed_media_release} error={errors.agreed_media_release} required>
                    I understand photos and video will be taken at the event and may be used to share and promote St. John&apos;s
                    Hacks. <Required />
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
            </FieldBox>

            {/* MLH's required checkboxes for member events: the first two must
                be agreed to, the third is optional. */}
            <FieldBox>
              <FieldSet>
                <FieldLegend variant="label">Major League Hacking agreements</FieldLegend>
                <FieldDescription>St. John&apos;s Hacks is an MLH member event. The first two are required to apply.</FieldDescription>
                <FieldGroup>
                  <CheckboxField name="mlh_code_of_conduct" defaultChecked={initial.mlh_code_of_conduct} error={errors.mlh_code_of_conduct} required>
                    I have read and agree to the <MlhLink href={MLH_POLICIES.codeOfConduct}>MLH Code of Conduct</MlhLink>.{" "}
                    <Required />
                  </CheckboxField>
                  <CheckboxField name="mlh_share_info" defaultChecked={initial.mlh_share_info} error={errors.mlh_share_info} required>
                    I authorize you to share my application/registration information with Major League Hacking for event
                    administration, ranking, and administration (including the creation of linked accounts on MLH and DEV
                    (dev.to)) in line with the <MlhLink href={MLH_POLICIES.privacy}>MLH Privacy Policy</MlhLink>. I further
                    agree to the terms of both the <MlhLink href={MLH_POLICIES.contestTerms}>MLH Contest Terms and Conditions</MlhLink>{" "}
                    and the <MlhLink href={MLH_POLICIES.privacy}>MLH Privacy Policy</MlhLink>. <Required />
                  </CheckboxField>
                  <CheckboxField name="mlh_emails" defaultChecked={initial.mlh_emails} error={errors.mlh_emails}>
                    I authorize MLH + DEV to send me occasional emails about relevant events, career opportunities, and
                    community announcements. <span className="text-muted-foreground">(optional)</span>
                  </CheckboxField>
                </FieldGroup>
              </FieldSet>
            </FieldBox>
          </Step>

          {reviewing && (
            <div className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">
                Check your answers before you submit. Use Edit to change anything; your answers are saved.
              </p>
              <ApplicationSummary values={reviewValues} email={email} hasResume onEdit={goTo} />
            </div>
          )}

          <Field>
            {state.status === "error" && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-signal"
              >
                {state.message}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              {/* Left: on the first step, back to the dashboard (without
                  saving); after that, back to the previous step in the same
                  spot. Outlined in the fields' border color, see-through
                  inside. */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                {reviewing ? (
                  <Button type="button" variant="ghost" className="border-input" onClick={() => goTo(LAST)} disabled={pending}>
                    <ChevronLeftIcon aria-hidden="true" />
                    Back to editing
                  </Button>
                ) : step === 0 ? (
                  <Button nativeButton={false} variant="ghost" className="border-input" render={<Link href="/dashboard" />}>
                    Dashboard
                  </Button>
                ) : (
                  <Button type="button" variant="ghost" className="border-input" onClick={() => goTo(step - 1)} disabled={pending}>
                    <ChevronLeftIcon aria-hidden="true" />
                    Back
                  </Button>
                )}
              </div>
              <div className="flex flex-col-reverse gap-3 sm:ml-auto sm:flex-row">
                <SaveStatus saving={pending} saved={saved} />
                {!reviewing && (
                  <Button type="submit" name="intent" value="save" variant="outline" disabled={pending}>
                    {pending && intent === "save" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                    Save draft
                  </Button>
                )}
                {reviewing ? (
                  <Button type="submit" name="intent" value="submit" disabled={pending}>
                    {pending && intent === "submit" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                    Submit application
                  </Button>
                ) : step < LAST ? (
                  <Button type="submit" name="intent" value="next" disabled={pending}>
                    {pending && intent === "next" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                    Next: {STEPS[step + 1].title}
                    <ChevronRightIcon aria-hidden="true" />
                  </Button>
                ) : (
                  <Button type="submit" name="intent" value="review" disabled={pending}>
                    {pending && intent === "review" && <Loader2Icon className="animate-spin" aria-hidden="true" />}
                    Review application
                    <ChevronRightIcon aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
            {reviewing && (
              <FieldDescription className="text-right">You can&apos;t change your answers after you submit.</FieldDescription>
            )}
          </Field>
        </FieldGroup>
      </ChangedContext>
    </form>
  )
}

/**
 * Where they are: five numbered circles (red up to the current step, which
 * has a glow), with each step's name to the right of its circle on tablet
 * screens and up. Each circle jumps to its step (nothing is lost; the answers
 * are all still in the form).
 */
function StepIndicator({
  step,
  reached,
  done,
  onPick,
}: {
  step: number
  /** The furthest step they've unlocked; later circles are locked. */
  reached: number
  /** Steps with every required question answered: a check mark, not a number. */
  done: boolean[]
  onPick: (step: number) => void
}) {
  return (
    // An outline in the fields' border color, so the steps sit in a box.
    <nav aria-label="Application steps" className="rounded-xl border border-input p-4 sm:px-8 sm:py-5">
      {/* Spread evenly across the form's width. */}
      <ol className="flex items-start justify-between">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => onPick(i)}
              disabled={i > reached}
              aria-current={i === step ? "step" : undefined}
              // The circle, then the step's name to its right.
              className="group flex shrink-0 items-center gap-2.5 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 disabled:cursor-default"
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold transition-colors",
                  (i < step || done[i]) && "border-primary bg-primary text-white",
                  i === step && "border-primary bg-primary text-white ring-4 ring-primary/30",
                  i > step && !done[i] && i <= reached && "border-white/25 text-white/60 group-hover:border-white/60 group-hover:text-white",
                  i > reached && "border-white/10 text-white/25",
                )}
              >
                {done[i] ? <CheckIcon className="size-5" strokeWidth={3} aria-hidden="true" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden max-w-20 text-left text-xs leading-tight font-semibold md:block",
                  i === step
                    ? "text-foreground"
                    : i > reached
                      ? "text-muted-foreground/50"
                      : "text-muted-foreground group-hover:text-foreground",
                )}
              >
                {s.title}
              </span>
              <span className="sr-only md:hidden">{s.title}</span>
              {done[i] && <span className="sr-only"> (done)</span>}
              {i > reached && <span className="sr-only"> (locked)</span>}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/**
 * One step's questions, hidden unless it's the current step. Its title shows
 * big above the progress bars, so here it's only for screen readers.
 */
function Step({
  index,
  current,
  description,
  children,
}: {
  index: number
  current: number
  description?: string
  children: ReactNode
}) {
  return (
    <div hidden={index !== current}>
      <FieldSet>
        <FieldLegend className="sr-only">{STEPS[index].title}</FieldLegend>
        {description && <FieldDescription>{description}</FieldDescription>}
        <FieldGroup>
          {/* On every step, above its questions. */}
          <p className="text-sm text-muted-foreground">
            Fields marked with an asterisk <span className="text-primary">*</span> are required.
          </p>
          {children}
        </FieldGroup>
      </FieldSet>
    </div>
  )
}

/**
 * The resume upload: a big drop area ("Drop your file here, or") with a
 * "Choose a PDF" button under it. The real file picker is hidden inside; a
 * dropped file is put into it, so the form handles both the same way (it
 * uploads on the next save).
 */
function ResumeDrop({
  inputRef,
  picked,
  onPick,
  error,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>
  /** The picked file's name, until it's uploaded. */
  picked: string | null
  onPick: (name: string | null) => void
  error: boolean
}) {
  const [dragging, setDragging] = useState(false)

  return (
    <div
      data-dragging={dragging || undefined}
      aria-invalid={error || undefined}
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
        setDragging(true)
      }}
      onDragLeave={(event) => {
        // Only when the pointer leaves the area, not when it moves onto a child.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        const input = inputRef.current
        if (!input || event.dataTransfer.files.length === 0) return
        // Into the real picker, then announced like a normal pick (so the
        // form marks itself unsaved and updates the step's check mark).
        const files = new DataTransfer()
        files.items.add(event.dataTransfer.files[0])
        input.files = files.files
        input.dispatchEvent(new Event("change", { bubbles: true }))
      }}
      className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-input px-6 py-10 text-center transition-colors aria-invalid:border-destructive data-dragging:border-primary data-dragging:bg-primary/10"
    >
      <FileUpIcon className="size-8 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm">Drop your file here, or</p>
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
        Choose a PDF
      </Button>
      <p id="resume-hint" className="text-xs text-muted-foreground">
        PDF, up to 5 MB
      </p>
      {picked && (
        <p className="text-sm font-medium break-all">
          {picked} <span className="font-normal text-muted-foreground">· uploads when you save</span>
        </p>
      )}
      <input
        ref={inputRef}
        id="resume"
        type="file"
        accept="application/pdf,.pdf"
        // The button above opens it; it stays reachable for screen readers.
        className="sr-only"
        tabIndex={-1}
        aria-describedby="resume-hint"
        onChange={(event) => onPick(event.target.files?.[0]?.name ?? null)}
      />
    </div>
  )
}

/**
 * Whether the draft is saved, beside Save draft: a red dot for saved, an
 * empty white ring for unsaved changes, a pulsing dot while saving.
 */
function SaveStatus({ saving, saved }: { saving: boolean; saved: boolean }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 text-sm text-white/75 sm:mr-2">
      <span
        aria-hidden="true"
        className={cn(
          "size-2.5 shrink-0 rounded-full border-2",
          saving ? "animate-pulse border-primary bg-primary/50" : saved ? "border-primary bg-primary" : "border-white",
        )}
      />
      {saving ? "Saving…" : saved ? "Draft saved" : "Draft not saved yet"}
    </p>
  )
}

/**
 * Groups related questions in a see-through box outlined in the fields'
 * border color, like the step circles' box.
 */
function FieldBox({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5 rounded-xl border border-input p-4 sm:p-6">{children}</div>
}

/** A one-line text question, with an optional hint under it. */
function TextField({
  name,
  label,
  description,
  error,
  required,
  optional,
  ...input
}: {
  name: RegistrationField
  label: string
  description?: string
  error?: string
  /** Adds a grey "(optional)" after the label. */
  optional?: boolean
} & Omit<React.ComponentProps<"input">, "name">) {
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>
        {label}
        {required && <> <Required /></>}
        {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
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
  description,
}: {
  name: RegistrationField
  label: string
  options: readonly string[]
  defaultValue: string
  error?: string
  required?: boolean
  description?: string
}) {
  const markChanged = useContext(ChangedContext)
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>
        {label}
        {required && <> <Required /></>}
      </FieldLabel>
      <Select id={name} name={name} defaultValue={defaultValue || null} required={required} onValueChange={markChanged}>
        <SelectTrigger aria-invalid={!!error || undefined} className="w-full">
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        {/* Always opens below the field (never flips up), the width of the
            field; a long list scrolls in the space below. */}
        <SelectContent alignItemWithTrigger={false} collisionAvoidance={{ side: "none" }}>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

/** The School dropdown's last option, which opens a box to type a school. */
const OTHER_SCHOOL = "Other (please specify below)"
/** How many schools the dropdown shows before and after the search is typed in. */
const SCHOOLS_AT_START = 25
const SCHOOLS_WHILE_SEARCHING = 50

/** Lowercase without accents, so "universite" finds "Université". */
function searchable(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
}

/**
 * The School question: a dropdown of MLH's verified schools
 * (public/schools.json, built by scripts/build-schools.mjs) with a search box
 * at the top of the menu. It shows the first few schools until something is
 * typed, then the matches. "Other (please specify below)" is always last and
 * opens a text box for a school that isn't listed.
 *
 * The list is ~700 KB, so it loads when the menu is first opened (or right
 * away for a saved draft, to tell a listed school from a typed one).
 * Whichever answer applies is sent with the form as "school".
 */
function SchoolField({
  defaultValue,
  error,
  required,
}: {
  defaultValue: string
  error?: string
  required?: boolean
}) {
  const markChanged = useContext(ChangedContext)
  const [schools, setSchools] = useState<string[] | null>(null)
  const [choice, setChoice] = useState<string | null>(defaultValue || null)
  const [other, setOther] = useState("")
  const [query, setQuery] = useState("")
  const loading = useRef(false)
  const choiceRef = useRef(choice)
  const otherInput = useRef<HTMLInputElement>(null)

  const load = useCallback(() => {
    if (loading.current) return
    loading.current = true
    fetch("/schools.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((list: string[]) => {
        setSchools(list)
        // A saved school that isn't on the list was typed under Other.
        const saved = choiceRef.current
        if (saved && saved !== OTHER_SCHOOL && !list.includes(saved)) {
          setOther(saved)
          setChoice(OTHER_SCHOOL)
          choiceRef.current = OTHER_SCHOOL
        }
      })
      // Let a later open try again.
      .catch(() => {
        loading.current = false
      })
  }, [])

  // A saved draft needs the list to show its answer the right way.
  useEffect(() => {
    if (defaultValue) load()
  }, [defaultValue, load])

  // Search keys are worked out once per list, not on every keystroke.
  const keys = useMemo(() => schools?.map(searchable) ?? [], [schools])
  const term = searchable(query.trim())
  const matches = useMemo(() => {
    if (!schools) return []
    if (!term) return schools
    return schools.filter((_, i) => keys[i].includes(term))
  }, [schools, keys, term])
  const shown = matches.slice(0, term ? SCHOOLS_WHILE_SEARCHING : SCHOOLS_AT_START)

  function pick(value: string | null) {
    setChoice(value)
    choiceRef.current = value
    markChanged()
    // Straight to the new box, so they can type their school.
    if (value === OTHER_SCHOOL) requestAnimationFrame(() => otherInput.current?.focus())
  }

  return (
    <>
      <Field data-invalid={(!!error && choice !== OTHER_SCHOOL) || undefined}>
        <FieldLabel htmlFor="school-trigger">
          School
          {required && <> <Required /></>}
        </FieldLabel>
        <Combobox.Root
          items={[...shown, OTHER_SCHOOL]}
          // The list above is already searched; don't search it again.
          filter={null}
          value={choice}
          onValueChange={(value) => pick(value as string | null)}
          inputValue={query}
          onInputValueChange={setQuery}
          onOpenChange={(open) => open && load()}
        >
          <Combobox.Trigger
            id="school-trigger"
            aria-invalid={(!!error && choice !== OTHER_SCHOOL) || undefined}
            className="flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-left text-sm transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
          >
            <span className={cn("line-clamp-1 flex-1", !choice && "text-muted-foreground")}>{choice ?? "Choose…"}</span>
            <ChevronDownIcon className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
          </Combobox.Trigger>
          <Combobox.Portal>
            {/* Opens below the field, its width, like the other dropdowns. */}
            <Combobox.Positioner sideOffset={4} collisionAvoidance={{ side: "none" }} className="isolate z-50">
              <Combobox.Popup className="flex max-h-[min(24rem,var(--available-height))] w-(--anchor-width) flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
                <div className="border-b border-border p-1.5">
                  <Combobox.Input
                    placeholder="Search schools"
                    aria-label="Search schools"
                    render={<Input className="h-8" />}
                  />
                </div>
                <Combobox.List className="flex-1 overflow-y-auto p-1">
                  {(school: string) =>
                    school === OTHER_SCHOOL ? (
                      <Fragment key={school}>
                        {shown.length > 0 && <Combobox.Separator className="-mx-1 my-1 h-px bg-border" />}
                        <Combobox.Item value={school} className={cn(SCHOOL_ITEM, "font-semibold")}>
                          {school}
                        </Combobox.Item>
                      </Fragment>
                    ) : (
                      <Combobox.Item key={school} value={school} className={SCHOOL_ITEM}>
                        {school}
                      </Combobox.Item>
                    )
                  }
                </Combobox.List>
                <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground" aria-live="polite">
                  {!schools
                    ? "Loading schools…"
                    : matches.length === 0
                      ? "No school matches. Pick Other to type yours."
                      : matches.length > shown.length
                        ? `Showing ${shown.length} of ${matches.length.toLocaleString()}. Keep typing to narrow it down.`
                        : `${matches.length.toLocaleString()} ${matches.length === 1 ? "school" : "schools"}`}
                </p>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
        {choice !== OTHER_SCHOOL && error && <FieldError>{error}</FieldError>}
      </Field>

      {choice === OTHER_SCHOOL ? (
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="school">
            Your school
            {required && <> <Required /></>}
          </FieldLabel>
          <Input
            ref={otherInput}
            id="school"
            name="school"
            value={other}
            onChange={(event) => setOther(event.target.value)}
            placeholder="Your school's full name"
            maxLength={MAX_LENGTH.school}
            autoComplete="organization"
            aria-invalid={!!error || undefined}
            required={required}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
      ) : (
        <input type="hidden" name="school" value={choice ?? ""} />
      )}
    </>
  )
}

const SCHOOL_ITEM =
  "cursor-default rounded-md px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium"

/**
 * A pick-one dropdown where one option ("Other", "Prefer to self-describe")
 * adds a text box, and what's typed there is saved as the answer instead.
 * A saved answer that isn't on the list comes back as that option with its
 * text. Whichever answer applies is sent with the form under `name`.
 */
function ChoiceWithOtherField({
  name,
  label,
  options,
  otherOption,
  otherLabel,
  otherPlaceholder,
  defaultValue,
  error,
  optional,
}: {
  name: "major"
  label: string
  options: readonly string[]
  /** The option that opens the text box. */
  otherOption: string
  otherLabel: string
  otherPlaceholder: string
  defaultValue: string
  error?: string
  /** Adds a grey "(optional)" after the question. */
  optional?: boolean
}) {
  const markChanged = useContext(ChangedContext)
  const listed = options.includes(defaultValue) && defaultValue !== otherOption
  const [choice, setChoice] = useState<string | null>(listed ? defaultValue : defaultValue ? otherOption : null)
  const [other, setOther] = useState(listed ? "" : defaultValue === otherOption ? "" : defaultValue)
  const otherInput = useRef<HTMLInputElement>(null)
  const isOther = choice === otherOption

  return (
    <>
      <Field data-invalid={(!!error && !isOther) || undefined}>
        <FieldLabel htmlFor={`${name}-choice`}>
          {label}
          {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
        </FieldLabel>
        <Select
          id={`${name}-choice`}
          defaultValue={choice}
          onValueChange={(value) => {
            setChoice(value as string | null)
            markChanged()
            // Straight to the new box, so they can type.
            if (value === otherOption) requestAnimationFrame(() => otherInput.current?.focus())
          }}
        >
          <SelectTrigger aria-invalid={(!!error && !isOther) || undefined} className="w-full">
            <SelectValue placeholder="Choose…" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} collisionAvoidance={{ side: "none" }}>
            {options.map((option) => (
              // Long options wrap instead of running off the menu's edge.
              <SelectItem key={option} value={option} className="*:whitespace-normal">
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!isOther && error && <FieldError>{error}</FieldError>}
      </Field>

      {isOther ? (
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor={name}>{otherLabel}</FieldLabel>
          <Input
            ref={otherInput}
            id={name}
            name={name}
            value={other}
            onChange={(event) => setOther(event.target.value)}
            placeholder={otherPlaceholder}
            maxLength={MAX_LENGTH[name]}
            aria-invalid={!!error || undefined}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
      ) : (
        <input type="hidden" name={name} value={choice ?? ""} />
      )}
    </>
  )
}

/**
 * A pick-one question as radio buttons, one per line, where one option
 * ("Other", "Prefer to self-describe") adds a text box under them; what's
 * typed there is saved as the answer instead. A saved answer that isn't on the
 * list comes back as that option with its text. The radio buttons have their
 * own name, so only the answer that applies is sent, under `name`.
 */
function RadioWithOtherField({
  name,
  legend,
  options,
  otherOption,
  otherLabel,
  otherPlaceholder,
  defaultValue,
  error,
  optional,
}: {
  name: "gender" | "pronouns"
  legend: string
  options: readonly string[]
  /** The option that opens the text box. */
  otherOption: string
  otherLabel: string
  otherPlaceholder: string
  defaultValue: string
  error?: string
  /** Adds a grey "(optional)" after the question. */
  optional?: boolean
}) {
  const listed = options.includes(defaultValue) && defaultValue !== otherOption
  const [choice, setChoice] = useState(listed ? defaultValue : defaultValue ? otherOption : "")
  const [other, setOther] = useState(listed || defaultValue === otherOption ? "" : defaultValue)
  const otherInput = useRef<HTMLInputElement>(null)
  const isOther = choice === otherOption

  return (
    <>
      <FieldSet data-invalid={(!!error && !isOther) || undefined}>
        <FieldLegend variant="label">
          {legend}
          {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
        </FieldLegend>
        <div className="flex flex-col gap-2.5">
          {options.map((option) => (
            <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name={`${name}-choice`}
                value={option}
                checked={choice === option}
                onChange={() => {
                  setChoice(option)
                  // Straight to the new box, so they can type.
                  if (option === otherOption) requestAnimationFrame(() => otherInput.current?.focus())
                }}
                className={RADIO}
              />
              {option}
            </label>
          ))}
        </div>
        {!isOther && error && <FieldError>{error}</FieldError>}
      </FieldSet>

      {isOther ? (
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor={name}>{otherLabel}</FieldLabel>
          <Input
            ref={otherInput}
            id={name}
            name={name}
            value={other}
            onChange={(event) => setOther(event.target.value)}
            placeholder={otherPlaceholder}
            maxLength={MAX_LENGTH[name]}
            aria-invalid={!!error || undefined}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
      ) : (
        <input type="hidden" name={name} value={choice} />
      )}
    </>
  )
}

/** Major / field of study (optional): MLH's list, with "Other (please specify)". */
function MajorField({ defaultValue, error }: { defaultValue: string; error?: string }) {
  return (
    <ChoiceWithOtherField
      name="major"
      label="Major / field of study"
      options={MAJORS}
      otherOption={MAJOR_OTHER}
      otherLabel="Your major"
      otherPlaceholder="Your major or field of study"
      defaultValue={defaultValue}
      error={error}
      optional
    />
  )
}

/**
 * A pick-all-that-apply question as chips: each option outlined like the Save
 * draft button, turning red with a check mark when picked (a real checkbox
 * inside, so the form sends them like checkboxes). An `alone` option ("None",
 * "Prefer Not to Answer") stands on its own: picking it clears the rest, and
 * picking anything else clears it. `detail` adds a text box under the chips
 * once `showWhen` says so.
 */
function ChipsField({
  name,
  legend,
  options,
  checked,
  alone,
  optional,
  columns,
  detail,
}: {
  name: "dietary_restrictions" | "race_ethnicity"
  legend: string
  options: readonly string[]
  checked: string[]
  alone?: string
  /** Adds a grey "(optional)" after the question. */
  optional?: boolean
  /** Three even columns of plain options with round buttons (on larger screens), instead of a wrapping row of chips. */
  columns?: boolean
  detail?: {
    name: "dietary_other" | "race_other"
    label: string
    placeholder: string
    defaultValue: string
    error?: string
    optional?: boolean
    /** Whether to show the box, given what's picked. */
    showWhen: (picked: Set<string>) => boolean
  }
}) {
  const [picked, setPicked] = useState(() => new Set(checked))

  function toggle(option: string, on: boolean) {
    setPicked((current) => {
      if (on && option === alone) return new Set([option])
      const next = new Set(current)
      if (alone) next.delete(alone)
      if (on) next.add(option)
      else next.delete(option)
      return next
    })
  }

  return (
    <>
      <FieldSet>
        <FieldLegend variant="label">
          {legend}
          {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
        </FieldLegend>
        <div className={columns ? "grid gap-x-4 gap-y-2.5 sm:grid-cols-3" : "flex flex-wrap gap-2"}>
          {options.map((option) => {
            const on = picked.has(option)
            // In columns: plain text with a round button (like the radio
            // questions) that fills red when picked; still pick-all-that-apply.
            if (columns) {
              return (
                <label key={option} className="flex cursor-pointer items-start gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    name={name}
                    value={option}
                    checked={on}
                    onChange={(event) => toggle(option, event.target.checked)}
                    className={cn(RADIO, "mt-0.5")}
                  />
                  {option}
                </label>
              )
            }
            return (
              <label
                key={option}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors select-none has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  on
                    ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border-input bg-input/30 hover:bg-input/50",
                )}
              >
                <input
                  type="checkbox"
                  name={name}
                  value={option}
                  checked={on}
                  onChange={(event) => toggle(option, event.target.checked)}
                  className="sr-only"
                />
                {on && <CheckIcon className="size-4" strokeWidth={3} aria-hidden="true" />}
                {option}
              </label>
            )
          })}
        </div>
      </FieldSet>
      {detail && detail.showWhen(picked) && (
        <TextField
          name={detail.name}
          error={detail.error}
          optional={detail.optional}
          label={detail.label}
          placeholder={detail.placeholder}
          defaultValue={detail.defaultValue}
        />
      )}
    </>
  )
}

/**
 * Dietary restrictions (optional). Once a real restriction is picked (not
 * None), a box for details ("what you're allergic to") shows under them.
 */
function DietaryField({
  checked,
  otherDefault,
  otherError,
}: {
  checked: string[]
  otherDefault: string
  otherError?: string
}) {
  return (
    <ChipsField
      name="dietary_restrictions"
      legend="Dietary restrictions"
      options={DIETARY}
      checked={checked}
      alone={DIETARY_NONE}
      optional
      detail={{
        name: "dietary_other",
        label: "Anything else we should know about food?",
        placeholder: "What you're allergic to, other needs",
        defaultValue: otherDefault,
        error: otherError,
        optional: true,
        showWhen: (picked) => [...picked].some((option) => option !== DIETARY_NONE),
      }}
    />
  )
}

/**
 * A written answer of up to 150 words, with a live "12 / 150 words" counter
 * under it (red once it's over). The server holds the same limit.
 */
function LongAnswerField({
  name,
  label,
  hint,
  defaultValue,
  error,
  required,
  optional,
  tall,
}: {
  name: (typeof LONG_ANSWERS)[number]
  label: string
  hint?: string
  defaultValue: string
  error?: string
  required?: boolean
  /** Adds a grey "(optional)" after the question. */
  optional?: boolean
  /** Starts with a taller box (the main written answers). */
  tall?: boolean
}) {
  const [words, setWords] = useState(() => countWords(defaultValue))
  const over = words > WORD_LIMIT

  return (
    <Field data-invalid={!!error || over || undefined}>
      <FieldLabel htmlFor={name} className="leading-snug">
        <span>
          {label}
          {required && <> <Required /></>}
          {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
        </span>
      </FieldLabel>
      <Textarea
        id={name}
        name={name}
        rows={5}
        // The box grows with what's typed; this is where it starts.
        className={tall ? "min-h-48" : undefined}
        maxLength={MAX_LENGTH[name]}
        defaultValue={defaultValue}
        onChange={(event) => setWords(countWords(event.target.value))}
        aria-describedby={`${name}-count`}
        aria-invalid={!!error || over || undefined}
      />
      <div className="flex items-start justify-between gap-4">
        {hint ? <FieldDescription>{hint}</FieldDescription> : <span />}
        <p
          id={`${name}-count`}
          className={cn("shrink-0 text-xs tabular-nums", over ? "font-semibold text-destructive" : "text-muted-foreground")}
        >
          {words} / {WORD_LIMIT} words
        </p>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}

/**
 * A radio button drawn here instead of the browser's own (which has a white
 * ring): a circle in the fields' border color, filled red with a gap around
 * the dot when picked.
 */
const RADIO =
  "size-4 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-input transition-colors outline-none checked:border-primary checked:bg-primary checked:shadow-[inset_0_0_0_2px_var(--background)] focus-visible:ring-3 focus-visible:ring-ring/50"

/** A pick-one question shown as radio buttons, one per line. */
function RadioField({
  name,
  legend,
  options,
  defaultValue,
  error,
  optional,
  onPick,
}: {
  name: RegistrationField
  legend: string
  options: readonly string[]
  defaultValue: string
  error?: string
  /** Adds a grey "(optional)" after the question. */
  optional?: boolean
  /** Told which option they pick. */
  onPick?: (option: string) => void
}) {
  return (
    <FieldSet data-invalid={!!error || undefined}>
      <FieldLegend variant="label">
        {legend}
        {optional && <> <span className="font-normal text-muted-foreground">(optional)</span></>}
      </FieldLegend>
      <div className="flex flex-col gap-2.5">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="radio"
              name={name}
              value={option}
              defaultChecked={defaultValue === option}
              onChange={() => onPick?.(option)}
              className={RADIO}
            />
            {option}
          </label>
        ))}
      </div>
      {error && <FieldError>{error}</FieldError>}
    </FieldSet>
  )
}

/** The teammates a person can list: a full team, less themselves. */
const TEAMMATES = TEAM_SIZE - 1

/**
 * "Do you have a team?", then, for Yes, a box for each teammate's name. The
 * names are saved as one answer, separated by commas; picking No saves none.
 */
function TeamField({
  hasTeamDefault,
  membersDefault,
  hasTeamError,
  membersError,
}: {
  hasTeamDefault: string
  membersDefault: string
  hasTeamError?: string
  membersError?: string
}) {
  // Drafts from before the Yes/No question may already have names.
  const start = hasTeamDefault || (membersDefault ? "Yes" : "")
  const [hasTeam, setHasTeam] = useState(start)
  const [names, setNames] = useState(() => {
    const saved = membersDefault.split(",").map((name) => name.trim()).filter(Boolean)
    // Any beyond the last box share it, so nothing already saved is lost.
    return Array.from({ length: TEAMMATES }, (_, i) => (i < TEAMMATES - 1 ? (saved[i] ?? "") : saved.slice(i).join(" ")))
  })
  // A comma inside a name would read as two people.
  const members = names.map((name) => name.replaceAll(",", " ").trim()).filter(Boolean).join(", ")

  return (
    <>
      <RadioField
        name="has_team"
        legend="Do you have a team?"
        options={HAS_TEAM}
        defaultValue={start}
        error={hasTeamError}
        optional
        onPick={setHasTeam}
      />
      {hasTeam === "Yes" && (
        <FieldSet data-invalid={!!membersError || undefined}>
          <FieldLegend variant="label">Who&apos;s on your team?</FieldLegend>
          <FieldDescription>Teams can have up to {TEAM_SIZE} people, including you.</FieldDescription>
          <input type="hidden" name="team_members" value={members} />
          <div className="flex flex-col gap-3">
            {names.map((name, i) => (
              <Input
                key={i}
                aria-label={`Teammate ${i + 1}'s name`}
                aria-invalid={(!!membersError && i === 0) || undefined}
                placeholder={`Teammate ${i + 1}'s full name`}
                value={name}
                maxLength={90}
                autoComplete="off"
                onChange={(event) => {
                  const typed = event.target.value
                  setNames((all) => all.map((n, j) => (j === i ? typed : n)))
                }}
              />
            ))}
          </div>
          {membersError && <FieldError>{membersError}</FieldError>}
        </FieldSet>
      )}
    </>
  )
}

/** MLH's policies, linked from their checkboxes. */
const MLH_POLICIES = {
  codeOfConduct: "https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md",
  contestTerms: "https://github.com/MLH/mlh-policies/blob/main/contest-terms.md",
  privacy: "https://github.com/MLH/mlh-policies/blob/main/privacy-policy.md",
}

/** A link to one of MLH's policies, opening in a new tab. */
function MlhLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
    >
      {children}
    </a>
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
