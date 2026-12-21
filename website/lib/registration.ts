// The registration form's questions, answer lists and rules. Shared by the
// form (client) and its server action. The database checks the same limits
// and required answers: keep this in step with the registrations migrations
// in supabase/migrations/ (the latest is 20261220200000_two_short_answers.sql).

import { COUNTRIES } from "@/lib/countries"

export { COUNTRIES }

// MLH's standard Level of Study answers, word for word, so they match MLH's
// reporting.
export const LEVELS_OF_STUDY = [
  "Less than Secondary / High School",
  "Secondary / High School",
  "Undergraduate University (2 year - community college or similar)",
  "Undergraduate University (3+ year)",
  "Graduate University (Masters, Professional, Doctoral, etc)",
  "Code School / Bootcamp",
  "Other Vocational / Trade Program or Apprenticeship",
  "Post Doctorate",
  "Other",
  "I'm not currently a student",
  "Prefer not to answer",
] as const

// MLH's standard Major / Field of Study answers. Optional. "Other (please
// specify)" opens a text box, and what's typed there is saved instead.
export const MAJOR_OTHER = "Other (please specify)"
export const MAJORS = [
  "Computer science, computer engineering, or software engineering",
  "Another engineering discipline (such as civil, electrical, mechanical, etc.)",
  "Information systems, information technology, or system administration",
  "A natural science (such as biology, chemistry, physics, etc.)",
  "Mathematics or statistics",
  "Web development or web design",
  "Business discipline (such as accounting, finance, marketing, etc.)",
  "Humanities discipline (such as literature, history, philosophy, etc.)",
  "Social science (such as anthropology, psychology, political science, etc.)",
  "Fine arts or performing arts (such as graphic design, music, studio art, etc.)",
  "Health science (such as nursing, pharmacy, radiology, etc.)",
  MAJOR_OTHER,
  "Undecided / No Declared Major",
  "My school does not offer majors / primary areas of study",
  "Prefer not to answer",
] as const

// MLH's standard dietary restriction answers, plus "None". Pick any (or
// None, on its own); details (like what the allergy is) go in dietary_other.
export const DIETARY_NONE = "None"
export const DIETARY = ["Vegetarian", "Vegan", "Celiac Disease", "Allergies", "Kosher", "Halal", DIETARY_NONE] as const

export const HEARD_FROM = [
  "Instagram",
  "LinkedIn",
  "Discord",
  "A friend",
  "My school or a club",
  "A past St. John's Hacks",
  "Other",
] as const

// Optional demographics ("About you" on the final step), MLH's standard
// answers. Never required, and not used to decide who gets in.

// Gender and pronouns: the "other" option opens a text box, and what's typed
// there is saved instead (so they're not checked against these lists).
export const GENDER_SELF_DESCRIBE = "Prefer to self-describe"
export const GENDERS = ["Man", "Woman", "Non-Binary", GENDER_SELF_DESCRIBE, "Prefer Not to Answer"] as const

export const PRONOUNS_OTHER = "Other"
export const PRONOUNS = ["She/Her", "He/Him", "They/Them", "She/They", "He/They", "Prefer Not to Answer", PRONOUNS_OTHER] as const

// Pick all that apply. "Other (Please Specify)" opens a text box
// (race_other); "Prefer Not to Answer" stands on its own.
export const RACE_OTHER = "Other (Please Specify)"
export const RACE_NONE = "Prefer Not to Answer"
export const RACE_ETHNICITY = [
  "Asian Indian",
  "Black or African",
  "Chinese",
  "Filipino",
  "Guamanian or Chamorro",
  "Hispanic / Latino / Spanish Origin",
  "Japanese",
  "Korean",
  "Middle Eastern",
  "Native American or Alaskan Native",
  "Native Hawaiian",
  "Samoan",
  "Vietnamese",
  "White",
  "Other Asian (Thai, Cambodian, etc)",
  "Other Pacific Islander",
  RACE_OTHER,
  RACE_NONE,
] as const

export const UNDERREPRESENTED = ["Yes", "No", "Unsure"] as const

export const SEXUAL_ORIENTATIONS = [
  "Heterosexual or straight",
  "Gay or lesbian",
  "Bisexual",
  "Different identity",
  "Prefer Not to Answer",
] as const

// MLH's education levels, for the highest one completed.
export const HIGHEST_EDUCATION = [
  "Less than Secondary / High School",
  "Secondary / High School",
  "Undergraduate University (2 year - community college or similar)",
  "Undergraduate University (3+ year)",
  "Graduate University (Masters, Professional, Doctoral, etc)",
  "Code School / Bootcamp",
  "Other Vocational / Trade Program or Apprenticeship",
  "Post Doctorate",
  "Other",
  "Prefer Not to Answer",
] as const

// Optional, on the logistics step.
export const SLEEPING_PLANS = ["I plan to sleep at the venue", "I have accommodations elsewhere", "Maybe"] as const

// Optional: whether they've been to a St. John's Hacks before.
export const ATTENDED_BEFORE = ["Yes", "No"] as const

// Optional: whether they have a team. If they do, the form asks for their
// teammates' names, kept together in team_members, separated by commas.
export const HAS_TEAM = ["Yes", "No"] as const
/** The most people on a team, counting the applicant. */
export const TEAM_SIZE = 4

const CHOICES = {
  country: COUNTRIES,
  level_of_study: LEVELS_OF_STUDY,
  heard_from: HEARD_FROM,
  underrepresented: UNDERREPRESENTED,
  sexual_orientation: SEXUAL_ORIENTATIONS,
  highest_education: HIGHEST_EDUCATION,
  sleeping_plans: SLEEPING_PLANS,
  attended_before: ATTENDED_BEFORE,
  has_team: HAS_TEAM,
} as const

// Pick-all-that-apply questions, and their options.
const MULTI_CHOICES = {
  dietary_restrictions: DIETARY,
  race_ethnicity: RACE_ETHNICITY,
} as const

export type RegistrationStatus = "draft" | "submitted" | "accepted" | "waitlisted" | "rejected" | "withdrawn"

/** The answers, as the form holds them (numbers as text, blanks as ""). */
export type RegistrationValues = {
  first_name: string
  last_name: string
  phone: string
  age: string
  country: string
  school: string
  school_location: string
  level_of_study: string
  graduation_year: string
  major: string
  heard_from: string
  github_url: string
  linkedin_url: string
  portfolio_url: string
  website_url: string
  share_resume_with_sponsors: boolean
  dietary_restrictions: string[]
  dietary_other: string
  sleeping_plans: string
  attended_before: string
  has_team: string
  team_members: string
  proud_project: string
  why_attend: string
  anything_else: string
  gender: string
  pronouns: string
  race_ethnicity: string[]
  race_other: string
  underrepresented: string
  sexual_orientation: string
  highest_education: string
  agreed_media_release: boolean
  // MLH's three checkboxes: the first two are required, the third optional.
  mlh_code_of_conduct: boolean
  mlh_share_info: boolean
  mlh_emails: boolean
}

export type RegistrationField = keyof RegistrationValues | "resume"
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export const emptyRegistration: RegistrationValues = {
  first_name: "",
  last_name: "",
  phone: "",
  age: "",
  country: "",
  school: "",
  school_location: "",
  level_of_study: "",
  graduation_year: "",
  major: "",
  heard_from: "",
  github_url: "",
  linkedin_url: "",
  portfolio_url: "",
  website_url: "",
  share_resume_with_sponsors: false,
  dietary_restrictions: [],
  dietary_other: "",
  sleeping_plans: "",
  attended_before: "",
  has_team: "",
  team_members: "",
  proud_project: "",
  why_attend: "",
  anything_else: "",
  gender: "",
  pronouns: "",
  race_ethnicity: [],
  race_other: "",
  underrepresented: "",
  sexual_orientation: "",
  highest_education: "",
  agreed_media_release: false,
  mlh_code_of_conduct: false,
  mlh_share_info: false,
  mlh_emails: false,
}

/** Needed to submit (not to save). Keep in step with submit_registration(). */
export const REQUIRED: (keyof RegistrationValues)[] = [
  "first_name",
  "last_name",
  "phone",
  "age",
  "country",
  "school",
  "school_location",
  "level_of_study",
  "graduation_year",
  "why_attend",
  "agreed_media_release",
  "mlh_code_of_conduct",
  "mlh_share_info",
]

/** Longest answer allowed for each text question. */
export const MAX_LENGTH: Partial<Record<keyof RegistrationValues, number>> = {
  first_name: 50,
  last_name: 50,
  phone: 30,
  school: 150,
  school_location: 150,
  major: 100,
  github_url: 300,
  linkedin_url: 300,
  portfolio_url: 300,
  website_url: 300,
  dietary_other: 200,
  team_members: 300,
  gender: 50,
  pronouns: 50,
  race_other: 100,
  // The long answers are held to 150 words (WORD_LIMIT); this is a backstop.
  proud_project: 1500,
  why_attend: 1500,
  anything_else: 1500,
}

/** The long answers, and the most words each can have. */
export const WORD_LIMIT = 150
export const LONG_ANSWERS = ["why_attend", "proud_project", "anything_else"] as const

/** Words in an answer, as the form's counter shows them. */
export function countWords(text: string) {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

export const RESUME_MAX_BYTES = 5 * 1024 * 1024
/** The age dropdown's choices: 13 to 65. Any of them can apply. */
export const AGES = Array.from({ length: 53 }, (_, i) => String(13 + i))
/**
 * The graduation year dropdown: 2025 to 2030, then "Beyond 2030". The
 * database keeps years as numbers, so "Beyond 2030" is stored as 2031
 * (lib/server/registration.ts swaps them on the way in and out).
 */
export const GRADUATION_BEYOND = "Beyond 2030"
export const GRADUATION_BEYOND_YEAR = 2031
export const GRADUATION_YEARS = [...Array.from({ length: 6 }, (_, i) => String(2025 + i)), GRADUATION_BEYOND]

export type RegistrationFormState =
  | { status: "idle" }
  | { status: "saved"; message: string }
  // saved: the answers were saved, but something else went wrong (submitting).
  | { status: "error"; message: string; errors: RegistrationErrors; saved?: boolean }

export const initialRegistrationState: RegistrationFormState = { status: "idle" }

const URL_FIELDS = ["github_url", "linkedin_url", "website_url", "portfolio_url"] as const
const PHONE = /^[+()\d\s.-]{7,30}$/

/** The answers in a submitted form, trimmed. Links get https:// if it's missing. */
export function readRegistration(formData: FormData): RegistrationValues {
  const text = (key: string) => {
    const value = formData.get(key)
    return typeof value === "string" ? value.trim() : ""
  }
  const values = { ...emptyRegistration }
  for (const key of Object.keys(emptyRegistration) as (keyof RegistrationValues)[]) {
    const empty = emptyRegistration[key]
    if (typeof empty === "string") (values[key] as string) = text(key)
    else if (typeof empty === "boolean") (values[key] as boolean) = formData.get(key) === "on"
  }
  // Pick-all-that-apply answers: only the real options, each once.
  for (const [key, options] of Object.entries(MULTI_CHOICES) as [keyof typeof MULTI_CHOICES, readonly string[]][]) {
    values[key] = [
      ...new Set(formData.getAll(key).filter((v): v is string => typeof v === "string" && options.includes(v))),
    ]
  }
  for (const key of URL_FIELDS) {
    if (values[key] && !/^https?:\/\//i.test(values[key])) values[key] = `https://${values[key]}`
  }
  return values
}

/**
 * Problems with the answers. Answers that are there must always make sense;
 * when submitting, the required ones must be there too.
 */
export function checkRegistration(values: RegistrationValues, { submitting }: { submitting: boolean }) {
  const errors: RegistrationErrors = {}

  for (const [key, max] of Object.entries(MAX_LENGTH) as [keyof RegistrationValues, number][]) {
    if ((values[key] as string).length > max) errors[key] = `Keep this under ${max} characters.`
  }
  for (const [key, list] of Object.entries(CHOICES) as [keyof typeof CHOICES, readonly string[]][]) {
    if (values[key] && !list.includes(values[key])) errors[key] = "Pick one of the options."
  }
  if (values.age && !AGES.includes(values.age)) {
    errors.age = "Pick one of the options."
  }
  if (values.graduation_year && !GRADUATION_YEARS.includes(values.graduation_year)) {
    errors.graduation_year = "Pick one of the options."
  }
  for (const key of LONG_ANSWERS) {
    if (countWords(values[key]) > WORD_LIMIT) errors[key] = `Keep this to ${WORD_LIMIT} words or fewer.`
  }
  if (values.phone && !PHONE.test(values.phone)) errors.phone = "Enter a phone number, like (718) 555-0123."
  for (const key of URL_FIELDS) {
    if (!values[key]) continue
    try {
      new URL(values[key])
    } catch {
      errors[key] = "Enter a full link, like https://github.com/you."
    }
  }

  if (submitting) {
    if (values.has_team === "Yes" && !values.team_members) {
      errors.team_members = "Add at least one teammate, or pick No."
    }
    for (const key of REQUIRED) {
      if (errors[key]) continue
      const value = values[key]
      if (value === "" || value === false) {
        errors[key] = typeof value === "boolean" ? "You need to agree to this to register." : "This is required."
      }
    }
  }
  return errors
}
