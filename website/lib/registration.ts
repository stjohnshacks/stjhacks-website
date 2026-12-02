// The registration form's questions, answer lists and rules. Shared by the
// form (client) and its server action. The database checks the same limits
// and required answers: keep this in step with
// supabase/migrations/20261117000000_create_registrations.sql.

export const LEVELS_OF_STUDY = [
  "Undergraduate (2-year)",
  "Undergraduate (4-year)",
  "Graduate",
  "Bootcamp or certificate program",
  "Recently graduated",
  "Other",
] as const

export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"] as const

export const DIETARY = ["Vegetarian", "Vegan", "Halal", "Kosher", "Gluten-free", "Dairy-free", "Nut allergy"] as const

export const HACKATHONS_ATTENDED = ["None, this is my first", "1–2", "3–5", "6 or more"] as const

export const SKILL_LEVELS = [
  "Beginner: I'm new to coding",
  "Intermediate: I've built a few projects",
  "Advanced: I build things regularly",
] as const

export const TEAM_STATUS = ["I have a team", "I'm looking for a team", "I'd like to work solo"] as const

export const HEARD_FROM = [
  "Instagram",
  "LinkedIn",
  "Discord",
  "A friend",
  "My school or a club",
  "A past St. John's Hacks",
  "Other",
] as const

// Optional demographics, to get a sense of who we reach. Never required, and
// not used to decide who gets in.
export const GENDERS = ["Woman", "Man", "Non-binary", "Another gender", "Prefer not to say"] as const

export const RACE_ETHNICITY = [
  "American Indian or Alaska Native",
  "Asian",
  "Black or African American",
  "Hispanic or Latino/a/x",
  "Middle Eastern or North African",
  "Native Hawaiian or Pacific Islander",
  "White",
  "Another race or ethnicity",
  "Prefer not to say",
] as const

export const FIRST_GENERATION = ["Yes", "No", "Not sure", "Prefer not to say"] as const

const CHOICES = {
  level_of_study: LEVELS_OF_STUDY,
  shirt_size: SHIRT_SIZES,
  hackathons_attended: HACKATHONS_ATTENDED,
  skill_level: SKILL_LEVELS,
  team_status: TEAM_STATUS,
  heard_from: HEARD_FROM,
  gender: GENDERS,
  first_generation: FIRST_GENERATION,
} as const

// Pick-all-that-apply questions, and their options.
const MULTI_CHOICES = {
  dietary_restrictions: DIETARY,
  race_ethnicity: RACE_ETHNICITY,
} as const

export type RegistrationStatus = "draft" | "submitted" | "accepted" | "waitlisted" | "rejected"

/** The answers, as the form holds them (numbers as text, blanks as ""). */
export type RegistrationValues = {
  full_name: string
  phone: string
  age: string
  school: string
  level_of_study: string
  graduation_year: string
  major: string
  hackathons_attended: string
  skill_level: string
  team_status: string
  interests: string
  heard_from: string
  github_url: string
  linkedin_url: string
  portfolio_url: string
  share_resume_with_sponsors: boolean
  shirt_size: string
  dietary_restrictions: string[]
  dietary_other: string
  gender: string
  race_ethnicity: string[]
  first_generation: string
  agreed_code_of_conduct: boolean
  agreed_media_release: boolean
}

export type RegistrationField = keyof RegistrationValues | "resume"
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export const emptyRegistration: RegistrationValues = {
  full_name: "",
  phone: "",
  age: "",
  school: "",
  level_of_study: "",
  graduation_year: "",
  major: "",
  hackathons_attended: "",
  skill_level: "",
  team_status: "",
  interests: "",
  heard_from: "",
  github_url: "",
  linkedin_url: "",
  portfolio_url: "",
  share_resume_with_sponsors: false,
  shirt_size: "",
  dietary_restrictions: [],
  dietary_other: "",
  gender: "",
  race_ethnicity: [],
  first_generation: "",
  agreed_code_of_conduct: false,
  agreed_media_release: false,
}

/** Needed to submit (not to save). Keep in step with submit_registration(). */
export const REQUIRED: (keyof RegistrationValues)[] = [
  "full_name",
  "phone",
  "age",
  "school",
  "level_of_study",
  "graduation_year",
  "major",
  "hackathons_attended",
  "skill_level",
  "team_status",
  "interests",
  "shirt_size",
  "agreed_code_of_conduct",
  "agreed_media_release",
]

/** Longest answer allowed for each text question. */
export const MAX_LENGTH: Partial<Record<keyof RegistrationValues, number>> = {
  full_name: 100,
  phone: 30,
  school: 150,
  major: 100,
  interests: 1000,
  github_url: 300,
  linkedin_url: 300,
  portfolio_url: 300,
  dietary_other: 200,
}

/** Everyone must be at least this old on the first day of the event. */
export const MIN_AGE = 18

export const RESUME_MAX_BYTES = 2 * 1024 * 1024
export const GRADUATION_YEARS = Array.from({ length: 9 }, (_, i) => String(2024 + i))

export type RegistrationFormState =
  | { status: "idle" }
  | { status: "saved"; message: string }
  | { status: "error"; message: string; errors: RegistrationErrors }

export const initialRegistrationState: RegistrationFormState = { status: "idle" }

const URL_FIELDS = ["github_url", "linkedin_url", "portfolio_url"] as const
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
  if (values.age && !(/^\d{1,3}$/.test(values.age) && +values.age <= 100)) {
    errors.age = "Enter your age as a number."
  } else if (values.age && +values.age < MIN_AGE) {
    errors.age = `You need to be ${MIN_AGE} or older on March 13, 2027 to attend.`
  }
  if (values.graduation_year && !GRADUATION_YEARS.includes(values.graduation_year)) {
    errors.graduation_year = "Pick one of the options."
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
