// Builds public/schools.json, the suggestions for the registration form's
// School field, from MLH's verified schools list (scripts/mlh-schools.csv).
//
//   node scripts/build-schools.mjs
//
// To update: download a fresh CSV from MLH, replace scripts/mlh-schools.csv
// and run this again. The list only suggests: applicants can still type a
// school that isn't on it.

import { readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const source = join(here, "mlh-schools.csv")
const target = join(here, "..", "public", "schools.json")

// Shown first, and added because MLH's list doesn't have it (it only has the
// Saint John's University in Minnesota).
const PINNED = ["St. John's University"]

// One quoted name per line; "" inside quotes is a literal quote. The first
// line is MLH's note about the list, not a school.
const names = readFileSync(source, "utf8")
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.trim())
  .filter((line) => line.startsWith('"') && line.endsWith('"'))
  .map((line) => line.slice(1, -1).replaceAll('""', '"').replace(/\s+/g, " ").trim())
  // The form keeps school names to 150 characters (lib/registration.ts).
  .filter((name) => name.length > 0 && name.length <= 150)

const seen = new Set(PINNED.map((name) => name.toLowerCase()))
const unique = []
for (const name of names) {
  const key = name.toLowerCase()
  if (seen.has(key)) continue
  seen.add(key)
  unique.push(name)
}
unique.sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }))

const schools = [...PINNED, ...unique]
writeFileSync(target, JSON.stringify(schools) + "\n")
console.log(`Wrote ${schools.length} schools to public/schools.json`)
