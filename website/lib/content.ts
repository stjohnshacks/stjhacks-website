// All editable site copy lives here.
// Anything marked PLACEHOLDER is invented and needs replacing before launch.

export const event = {
  date: "March 13–14, 2027",
  venue: "Marillac Terrace, St. John's University Queens Campus",
  // The first day, for the countdown on the hacker dashboard (New York time).
  startDate: "2027-03-13",
  // The moment it starts, for the Red Storm Watch countdown on the dashboard.
  // Midnight New York time (EST, -05:00) until the real start time is set.
  startsAt: "2027-03-13T00:00:00-05:00",
}

// The site's address, used for search engines (sitemap, robots, links in the
// event details). Set NEXT_PUBLIC_SITE_URL to the final domain; on Vercel it
// falls back to the project's production address.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")

// What shows up on Google: the page title (the blue link) and description
// (the text under it), taken from the hero.
export const seo = {
  title: "St. John's Hacks 2027 | NYC's Red Storm Hackathon",
  description:
    "A Red Storm is brewing over NYC. St. John's Hacks is a free, 36-hour student hackathon on March 13–14, 2027 at St. John's University in Queens. Every major and skill level welcome. Food included. Join the waitlist.",
  keywords: [
    "St. John's Hacks",
    "hackathon",
    "NYC hackathon",
    "Queens",
    "St. John's University",
    "Red Storm",
    "student hackathon",
    "beginner-friendly hackathon",
  ],
}

// Shown on the subway train below the hero. Check the address and map link
// before launch.
export const location = {
  place: "Marillac Terrace",
  campus: "St. John's University, Queens Campus",
  address: "8000 Utopia Parkway, Queens, NY 11439",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Marillac Hall, St. John's University, 8000 Utopia Parkway, Queens, NY 11439"),
}

// Set to "/mascot.png" once the transparent PNG is in website/public/.
export const mascot: string | null = null

// Where the Register buttons go. Signed-out visitors are sent on from there
// to create an account first (see proxy.ts).
export const registerHref = "/register"

// The /register page. While `open` is true, signed-in hackers see the
// application form; set it to false to close registration (anyone who already
// submitted still sees their status). Before opening, run the registrations
// migration in Supabase (supabase/migrations/20261117000000_create_registrations.sql).
export const registration = {
  open: true,
  heading: "Register for St. John's Hacks",
  intro:
    "Tell us a bit about yourself. Your answers save as you go with Save draft, so you can come back and finish anytime. Questions marked * are required.",
  // Above the optional demographic questions on the form.
  demographicsNote:
    "Everything in this part is optional and is never used in admission decisions. Major League Hacking asks so it can see who hackathons reach, and who they are still missing.",
  closedHeading: "You're all set",
  closedBody:
    "Registration isn't open yet. Your account is ready, and we'll email you as soon as the application opens so you can grab your spot.",
  // What the hacker dashboard says for each application status. Organizers
  // set accepted, waitlisted and rejected.
  statuses: {
    draft: {
      label: "In progress",
      heading: "Finish your application",
      body: "Your answers are saved. Pick up where you left off and submit when you're ready.",
    },
    submitted: {
      label: "Submitted",
      heading: "Application received",
      body: "Thanks for applying! We're reviewing applications and will email you with a decision. You don't need to do anything else for now.",
    },
    accepted: {
      label: "Accepted",
      heading: "You're in!",
      body: "Congratulations, you've been accepted to St. John's Hacks. Watch your email for event details and next steps.",
    },
    waitlisted: {
      label: "Waitlisted",
      heading: "You're on the waitlist",
      body: "We've had more applications than spots. You're on the waitlist, and we'll email you right away if a spot opens up.",
    },
    rejected: {
      label: "Not accepted",
      heading: "Thanks for applying",
      body: "We weren't able to offer you a spot this time. We hope to see you at a future St. John's Hacks.",
    },
    withdrawn: {
      label: "Withdrawn",
      heading: "You withdrew your application",
      body: "Thanks for letting us know. Changed your mind? Email us and we'll see what we can do.",
    },
  },
}

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Our Story", href: "#our-story" },
  { label: "Team", href: "#team" },
  { label: "Past Events", href: "#past-events" },
  { label: "Sponsors", href: "#sponsors" },
  { label: "FAQ", href: "#faq" },
]

export const about = {
  heading: "36 hours to build something.",
  intro:
    "St. John's Hacks is a 36-hour hackathon at St. John's University in Queens, New York, open to any college student. Bring an idea, build it with a team, and put your project in the running for a prize.",
  // The quick facts, shown as a row of tiles: the big value, then a short label.
  facts: [
    { value: "March 13–14", label: "36 hours of hacking" },
    { value: "Queens, NY", label: "at St. John's University" },
    { value: "Free", label: "food included" },
    { value: "All levels", label: "any college student" },
  ],
  weekendHeading: "Your weekend",
  // Kept to an even number so the two columns come out square.
  weekend: [
    { title: "Express your idea", body: "Bring the thing you've been wanting to make, or find one with your team." },
    { title: "Build something", body: "Spend the weekend turning it into something real you can show." },
    { title: "Meet others", body: "Work alongside students from every school, major, and background." },
    { title: "Go for a prize", body: "Every project is considered for a prize at the end of the weekend." },
  ],
  // The note for beginners, then the call to action in bold.
  closing: {
    body: "You don't need to be an expert, have a perfect idea, or bring years of experience. Beginners are welcome, and it's a great place to learn by doing.",
    callToAction: "Just start.",
  },
}

// The conversation on the sidewalk under the hero: a pigeon asks, Johnny
// Thunderbird answers. Keep each line short; they show in speech bubbles.
export const streetChat = [
  { question: "Wait, what's going on here?", answer: "St. John's Hacks! March 13–14 at Marillac Terrace." },
  { question: "Do I gotta know how to code?", answer: "Nope. Every major, every skill level." },
  { question: "I don't got a team…", answer: "Come solo. You'll find one there." },
  { question: "How much is it?", answer: "Free. Food included." },
]

export const story = {
  heading: "Our story",
  milestones: [
    {
      when: "2024",
      title: "The idea",
      body: "A group of students wanted a hackathon made for St. John's students, so they started planning one.",
    },
    {
      when: "2025",
      title: "St. John's Hacks is born",
      body: "The first St. John's Hacks filled St. Augustine Hall with St. John's students building together.",
    },
    {
      when: "2026",
      title: "Back again",
      body: "Same format, more people, and new sponsors joining in.",
    },
    {
      when: "2027",
      title: "Going bigger",
      body: "On March 13–14, 2027, we're going bigger and opening St. John's Hacks to the public.",
    },
  ],
}

// The team, one roster per year, newest first; a dropdown on the site picks
// the year, starting on the first one.
//
// Each person is written once in `people` (name, photo and links), then each
// year lists who was on the team that year and their role, in the order they
// show: three per row on desktop. To add someone new, add them to `people`,
// then add them to the years they were on the team.
//
// Photos live in website/public/team/ (square works best); without one
// (photo: null), the person's initials show instead. Links are optional and
// show on the poster, e.g. { label: "LinkedIn", href: "https://www.linkedin.com/in/..." }.
// A year with no one in it yet shows a short "coming soon" note.
type TeamLink = { label: "LinkedIn" | "GitHub" | "Instagram" | "Website"; href: string }
type Person = { name: string; photo: string | null; links: TeamLink[] }
export type TeamMember = Person & { role: string }

const people = {
  tomas: {
    name: "Tomas Santos",
    photo: "/team/tomas-santos.jpg",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/tjsydev/" }],
  },
  lauren: {
    name: "Lauren Rodriguez",
    photo: "/team/lauren-rodriguez.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/lauren-erodriguez/" }],
  },
  jennifer: {
    name: "Jennifer Venus",
    photo: "/team/jennifer-venus.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/jennifervenus/" }],
  },
  sebastian: {
    name: "Sebastian Torres",
    photo: "/team/sebastian-torres.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/torres-codes" }],
  },
  brian: {
    name: "Brian Martinez",
    photo: "/team/brian-martinez.jpg",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/brian-martinez-flores/" }],
  },
  gianni: {
    name: "Gianni Faruzzo",
    photo: "/team/gianni-faruzzo.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/giannnidfaruzzo/" }],
  },
  umair: {
    name: "Umair Mahmood",
    photo: "/team/umair-mahmood.jpg",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/umair-swe/" }],
  },
  gali: {
    name: "Gali Desir",
    photo: "/team/gali-desir.jpg",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/the-gali-desir/" }],
  },
  joshua: {
    name: "Joshua Peguero",
    photo: "/team/joshua-peguero.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/joshua-peguero/" }],
  },
  faizan: {
    name: "Faizan Ahmed",
    photo: "/team/faizan-ahmed.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/faizancodes/" }],
  },
  hinna: {
    name: "Hinna Zeejah",
    photo: "/team/hinna-zeejah.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/hinna-zeejah/" }],
  },
  david: {
    name: "David Rosoff",
    photo: "/team/david-rosoff.png",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/davidrosoff/" }],
  },
  gabriel: {
    name: "Gabriel Paredes",
    photo: "/team/gabriel-paredes.jpg",
    links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/gabriel-paredes-rojas/" }],
  },
} satisfies Record<string, Person>

// The co-founders always lead every year's team, in this order, whatever
// order the year lists them in. Everyone else follows in the order listed.
const cofounders: (keyof typeof people)[] = ["tomas", "lauren", "jennifer", "sebastian"]

/** One year's team, as [person, role that year] pairs. */
function roster(entries: [keyof typeof people, string][]): TeamMember[] {
  const rank = (key: keyof typeof people) => {
    const i = cofounders.indexOf(key)
    return i === -1 ? cofounders.length : i
  }
  return [...entries]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([key, role]) => ({ ...people[key], role }))
}

export const team = {
  heading: "The team",
  intro: "The students putting St. John's Hacks together.",
  seasons: [
    {
      // Sebastian is the fourth co-founder, and Gali and Joshua end the
      // bottom row.
      season: "2027",
      members: roster([
        ["tomas", "Co-founder"],
        ["lauren", "Co-founder"],
        ["jennifer", "Co-founder"],
        ["sebastian", "Co-founder"],
        ["brian", "Organizer"],
        ["gianni", "Organizer"],
        ["umair", "Organizer"],
        ["gali", "Organizer"],
        ["joshua", "Organizer"],
      ]),
    },
    {
      // TODO: more people to add.
      season: "2026",
      members: roster([
        ["tomas", "Co-founder"],
        ["lauren", "Co-founder"],
        ["jennifer", "Co-founder"],
        ["brian", "Organizer"],
        ["umair", "Organizer"],
        ["gianni", "Organizer"],
        ["faizan", "Organizer"],
        ["hinna", "Organizer"],
        ["david", "Organizer"],
      ]),
    },
    {
      season: "2025",
      members: roster([
        ["tomas", "Co-founder"],
        ["lauren", "Co-founder"],
        ["jennifer", "Co-founder"],
        ["hinna", "Organizer"],
        ["gabriel", "Organizer"],
        ["david", "Organizer"],
        ["faizan", "Organizer"],
      ]),
    },
  ] as { season: string; members: TeamMember[] }[],
}

// Past events, newest first, each with its photos for the jumbotron. Photos
// live in website/public/events/<year>/ as web-sized JPGs (about 2000px
// wide); landscape fills the screen best. Each caption is the photo's
// description for screen readers.
export const pastEvents = {
  heading: "Past events",
  events: [
    {
      name: "St. John's Hacks 2026",
      season: "2026",
      photos: [
        { src: "/events/2026/01.jpg", caption: "The St. John's Hacks title slide, with Johnny Thunderbird beside the screen" },
        { src: "/events/2026/02.jpg", caption: "Two hackers at their laptops" },
        { src: "/events/2026/03.jpg", caption: "Hackers working in the computer lab" },
        { src: "/events/2026/04.jpg", caption: "A full room of hackers at the kickoff" },
        { src: "/events/2026/05.jpg", caption: "The team at the front of the room" },
        { src: "/events/2026/06.jpg", caption: "A winning team holding their prize check" },
      ],
    },
    {
      name: "St. John's Hacks 2025",
      season: "2025",
      photos: [
        { src: "/events/2025/01.jpg", caption: "Two hackers working on their laptops" },
        { src: "/events/2025/02.jpg", caption: "A hacker coding at a lab workstation" },
        { src: "/events/2025/03.jpg", caption: "Four hackers posing together" },
        { src: "/events/2025/04.jpg", caption: "Five hackers in front of the St. John's backdrop" },
        { src: "/events/2025/05.jpg", caption: "The group in front of the St. John's backdrop" },
        { src: "/events/2025/06.jpg", caption: "Hackers listening in the lecture hall" },
      ],
    },
  ] as { name: string; season: string; photos: { src: string; caption: string }[] }[],
}

// How to reach us, shown in the footer.
export const contact = {
  email: "stjohnshacks@gmail.com",
  social: [
    { label: "Instagram", handle: "@stjhacks", href: "https://www.instagram.com/stjhacks/" },
    { label: "LinkedIn", handle: "STJ Hacks", href: "https://www.linkedin.com/company/stj-hacks/" },
    { label: "Discord", handle: "Join the server", href: "https://discord.com/invite/3GDFszAswT" },
  ] as { label: "Instagram" | "LinkedIn" | "Discord"; handle: string; href: string }[],
}

export type Sponsor = {
  name: string
  /** In website/public/sponsors/. Without one, the card shows the name. */
  logo: string | null
  href: string | null
  /** The card's color, matching the logo's own background. */
  background: string
  /** "cover" fills the card (cropping empty margins); "contain" shows the whole image. */
  fit: "cover" | "contain"
  /** Enlarges a logo that sits small in the middle of a big image. */
  zoom: number
  /** Every year they sponsored. */
  years: number[]
  /** A few sentences about them, for the sponsors page. */
  about: string | null
  /**
   * The card's size on the sponsors page: large (full row, a big logo), wide
   * (full row, a medium logo), small (a quarter of the row, logo and name
   * only), or normal (half the row) without it.
   */
  size?: "large" | "wide" | "small"
}

// The sponsors on the home page and the /sponsors page. Everyone who has
// ever sponsored goes in `list` once, with every year they sponsored in
// `years`: the ones with `year` are this year's sponsors (on the home page
// and at the top of /sponsors), and everyone with an earlier year is listed
// under past sponsors on /sponsors.
export const sponsors = {
  year: 2027,
  heading: "Sponsors",
  // On the home page while no sponsors for this year are in yet.
  comingSoon: "This year's sponsors are coming soon.",
  viewAllLabel: "View all sponsors",
  viewAllHref: "/sponsors",
  contactLabel: "Email us about sponsoring",
  // The same address as the footer's, with the subject filled in.
  contactHref: `mailto:${contact.email}?subject=Sponsoring%20St.%20John%27s%20Hacks`,
  // The /sponsors page.
  page: {
    heading: "Our Sponsors",
    intro: "St. John's Hacks is made possible by our amazing sponsors.",
    pastHeading: "Past sponsors",
    callToAction: {
      heading: "Become a sponsor",
      body: "Put your name in front of hundreds of student builders in New York City. Sponsor a prize, run a workshop, send mentors, or recruit for jobs and internships. We'd like to talk.",
    },
  },
  list: [
    {
      name: "Adobe",
      size: "large",
      logo: "/sponsors/Adobe_Corporate_wordmark.svg.webp",
      href: "https://www.adobe.com",
      background: "#ffffff",
      fit: "contain",
      // Shrunk so the tightly cropped wordmark has room around it.
      zoom: 0.72,
      years: [2027],
      // PLACEHOLDER
      about: "Adobe makes the software people use to design, edit photos and video, and work with documents, including Photoshop, Illustrator, Premiere Pro, and Acrobat.",
    },
    {
      name: "DTCC",
      size: "large",
      logo: "/sponsors/dtcc-wordmark-huntergreen.png",
      href: "https://www.dtcc.com",
      background: "#ffffff",
      fit: "contain",
      // Shrunk so the tightly cropped wordmark has room around it.
      zoom: 0.62,
      years: [2027],
      // PLACEHOLDER
      about: "The Depository Trust & Clearing Corporation (DTCC) runs the systems that clear and settle trades across the world's financial markets.",
    },
    {
      // A long card across the full row.
      name: "CBL",
      size: "wide",
      logo: "/sponsors/CBL-logo.png",
      href: "https://hluce.org/",
      background: "#ffffff",
      fit: "contain",
      zoom: 1,
      years: [2027],
      // PLACEHOLDER: a sentence or two about them.
      about: null,
    },
    {
      // Normal size: half the row, the width of two small cards.
      name: "Wagmi Connect",
      logo: "/sponsors/wagmi-logo.jpg",
      href: "https://wagmiconnect.com/",
      // The logo is a square with its own gradient: shown whole, centered,
      // on a white tile.
      background: "#ffffff",
      fit: "contain",
      // Shrunk so there's white space above and below the square, too.
      zoom: 0.75,
      years: [2027],
      // PLACEHOLDER: a sentence or two about them.
      about: null,
    },
    {
      // Normal size, like Wagmi Connect: the two share a row.
      name: "Superhuman",
      logo: "/sponsors/superhuman-logo.png",
      href: "https://superhuman.com",
      background: "#ffffff",
      fit: "contain",
      zoom: 1,
      years: [2027],
      // PLACEHOLDER: a sentence or two about them.
      about: null,
    },
    {
      name: "Canva",
      size: "small",
      logo: "/sponsors/canva-logo.jpg",
      href: "https://www.canva.com",
      background: "#ffffff",
      fit: "contain",
      zoom: 1,
      years: [2027],
      // Small cards don't show a description.
      about: null,
    },
    {
      name: "Base44",
      size: "small",
      logo: "/sponsors/Base44-Logo.jpg",
      href: "https://base44.com",
      background: "#ffffff",
      fit: "cover",
      // Shrunk so the logo, which runs nearly edge to edge, has room around it.
      zoom: 0.85,
      years: [2027],
      about: null,
    },
    {
      name: "St. John's Collins College of Professional Studies",
      size: "small",
      logo: "/sponsors/st-johns-ccps.jpg",
      href: "https://www.stjohns.edu/academics/schools/college-professional-studies",
      background: "#061b2e",
      fit: "contain",
      zoom: 1,
      // PLACEHOLDER: add any earlier years they sponsored.
      years: [2027],
      // PLACEHOLDER
      about: "The Collins College of Professional Studies is the St. John's college for computer science, cyber security, data science, and other career-focused programs.",
    },
    {
      name: "Monster",
      size: "small",
      logo: "/sponsors/monster-logo.webp",
      href: "https://www.monsterenergy.com",
      background: "#ffffff",
      fit: "contain",
      // Shrunk so the logo, which runs edge to edge, has room around it.
      zoom: 0.75,
      years: [2027],
      // Small cards don't show a description.
      about: null,
    },
    // PLACEHOLDER: the years these three sponsored. Until then they're listed
    // under past sponsors without a year.
    {
      name: "Maspeth Federal Savings",
      logo: "/sponsors/maspeth-federal-savings.png",
      href: "https://www.maspethfederal.com",
      background: "#ffffff",
      fit: "cover",
      zoom: 1,
      years: [],
      about: null,
    },
    {
      name: "Headstarter",
      logo: "/sponsors/headstarter.png",
      href: "https://headstarter.co",
      background: "#070b13",
      fit: "cover",
      zoom: 1.8,
      years: [],
      about: null,
    },
    {
      name: "TOLTIQ",
      logo: "/sponsors/toltiq.png",
      href: "https://www.toltiq.com",
      background: "#000204",
      fit: "cover",
      zoom: 1.3,
      years: [],
      about: null,
    },
  ] as Sponsor[],
}

/** This year's sponsors, in the order they're listed. */
export const currentSponsors = sponsors.list.filter((s) => s.years.includes(sponsors.year))

/** Everyone who sponsored an earlier year (or whose years aren't filled in yet). */
export const pastSponsors = sponsors.list.filter(
  (s) => s.years.length === 0 || s.years.some((year) => year < sponsors.year),
)

// PLACEHOLDER
export const faqs = [
  {
    question: "Who can attend?",
    answer:
      "Any college student can attend, whatever their age, school, major, or experience.",
  },
  {
    question: "Do I need to know how to code?",
    answer:
      "No. Teams need designers, writers, and presenters too, and mentors can help you learn as you go.",
  },
  {
    question: "How much does it cost?",
    answer: "It's free, and that includes food.",
  },
  {
    question: "Do I need a team?",
    answer:
      "No. You can come with a team or find one at the start of the event.",
  },
  {
    question: "What should I bring?",
    answer:
      "Bring your laptop, a charger, and an ID. We'll handle the rest.",
  },
  {
    question: "How do I register?",
    answer:
      "Registration isn't open yet. Join the waitlist at the top of this page and we'll email you when it opens.",
  },
]
