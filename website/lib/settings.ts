// Shared by the Settings page's forms (client) and their server actions
// (app/actions/settings.ts).

/** What a settings form shows after it's sent. */
export type SettingsState =
  | { status: "idle" }
  | { status: "done"; message: string }
  | { status: "error"; message: string }

export const initialSettingsState: SettingsState = { status: "idle" }
