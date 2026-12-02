// All editable site copy lives here.
// Anything marked PLACEHOLDER is invented and needs replacing before launch.

export const event = {
  date: "March 13–14, 2027",
  venue: "Marillac Terrace, St. John's University Queens Campus",
  // The first day, for the countdown on the hacker dashboard (New York time).
  startDate: "2027-03-13",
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
    "Tell us a bit about yourself. Your answers save as you go with Save for later, so you can come back and finish anytime. Questions marked * are required.",
  // Above the optional demographic questions on the form.
  demographicsNote:
    "These questions are optional. We ask only to get a sense of who our hackers are, so we can make St. John's Hacks welcoming to everyone. Your answers aren't used to decide who gets in, and we only ever look at them as totals.",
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
const cofounders: (keyof typeof people)[] = ["tomas", "lauren", "jennifer"]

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
      // Sebastian starts the row after the co-founders, and Gali and Joshua
      // end the bottom row.
      season: "2027",
      members: roster([
        ["tomas", "Co-founder"],
        ["lauren", "Co-founder"],
        ["jennifer", "Co-founder"],
        ["sebastian", "Organizer"],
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

// The privacy policy at /privacy. It describes what the site really does
// today: keep it in step when that changes (registration questions, résumés
// for sponsors, analytics, a new email or hosting service), and move
// `updated` forward. Have a faculty advisor or the university look it over.
// PLACEHOLDER: the retention period ("12 months after the event") is a
// suggested default; confirm it's what the team wants to commit to. Also
// confirm what St. John's University needs (e.g. a guest list for campus
// access) and keep the "Who we share it with" list accurate.
export const privacy = {
  heading: "Privacy Policy",
  updated: "November 17, 2026",
  intro: [
    "St. John's Hacks is a free, student-run hackathon at St. John's University in Queens, New York. This policy explains what information this website collects, how we use it, and the choices you have.",
    "The short version: we collect only what we need to run the event and keep you updated. We don't sell your information, show ads, or track you around the web.",
  ],
  sections: [
    {
      heading: "What we collect",
      paragraphs: ["We collect information you give us, and a small amount that's created automatically when you use the site."],
      list: [
        "Waitlist: your name and email address, when you joined, and whether we've sent your confirmation email.",
        "Account (email and password): your name, email address and password. Your password is stored only in scrambled (hashed) form by our sign-in provider; we can never see it.",
        "Account (Google or GitHub): if you sign in with Google or GitHub, they share your name, email address, profile picture and an account ID with us. We never see your Google or GitHub password, and we can't access anything else in those accounts.",
        "Registration: your answers on the application, including your phone number, age, school, year and major, your coding experience and interests, how you heard about us, t-shirt size, dietary needs, any links you add (like GitHub or LinkedIn), and your résumé if you upload one.",
        "Optional demographics: if you choose to answer, your gender, race or ethnicity, and whether you're the first in your family to go to college. Every one of these questions is optional and has a \"Prefer not to say\" answer.",
        "Automatically: the cookies that keep you signed in (see below), and the basic technical details our service providers log to run and protect the site, such as your IP address, browser type and the pages you request.",
      ],
    },
    {
      heading: "How we use it",
      list: [
        "To run the waitlist and send you emails about St. John's Hacks, like your confirmation, when registration opens, and event updates.",
        "To let you create an account and sign in.",
        "To review your application and let you know our decision.",
        "To plan the event: food for your dietary needs, t-shirts, and space for everyone.",
        "To understand who our hackers are, using demographic answers only as totals (for example, how many first-generation students applied). They're never used to decide who gets in, and we never share them in a way that identifies you.",
        "To keep the site secure and working, and to prevent spam and abuse.",
      ],
      after: [
        "We don't sell your information or use it for advertising. We share your résumé with sponsors only if you say yes on the application (see below).",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "We only use the cookies needed to keep you signed in to your account. We don't use analytics, advertising or tracking cookies. If you block cookies, the site still works, but you won't be able to sign in.",
      ],
    },
    {
      heading: "Who we share it with",
      paragraphs: ["We share information only with the services that help us run the site, and only so they can do that job for us:"],
      list: [
        "Supabase, which stores the waitlist, accounts, applications and résumés, and handles sign-in.",
        "Resend, which sends our emails.",
        "Google or GitHub, if you choose to sign in with them.",
        "The company that hosts this website.",
      ],
      after: [
        "Sponsors: only if you check the box on your application, we share your résumé, name, email, school, and the links you added with our sponsors so they can contact you about jobs and internships. You can change your mind anytime before the event by emailing us.",
        "Caterers get totals for each dietary need, never names.",
        "We may also share information if the law requires it, or if we need to in order to protect the safety of participants or others.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep waitlist, account and application information, including résumés, until you ask us to delete it, or until 12 months after the event, whichever comes first. Our service providers may keep their technical logs for a short time on their own schedules.",
      ],
    },
    {
      heading: "Your choices",
      list: [
        "Stop getting emails: reply to any of our emails, or email us, and we'll take you off the list.",
        "See, correct or delete your information: email us from the address you signed up with, and we'll take care of it within 30 days.",
      ],
    },
    {
      heading: "Keeping it safe",
      paragraphs: [
        "We use reasonable measures to protect your information: the site uses encrypted connections, passwords are stored only in scrambled form, résumés are kept in private storage, and only the organizers who need it can see the waitlist, accounts and applications. No system is perfectly secure, so we can't promise that nothing will ever go wrong, but we'll tell you if something does that affects you.",
      ],
    },
    {
      heading: "Age",
      paragraphs: [
        "St. John's Hacks is for college students who are 18 or older on the first day of the event. The site isn't meant for anyone younger, and we don't knowingly collect their information. If you think someone under 18 has given us information, email us and we'll delete it.",
      ],
    },
    {
      heading: "Changes to this policy",
      paragraphs: [
        "We'll update this page when what we collect changes, for example when registration opens, and change the date at the top. If a change is significant, we'll email the people it affects.",
      ],
    },
  ] as LegalSection[],
}

/** One section of a policy page: paragraphs, then a list, then more paragraphs. */
export type LegalSection = { heading: string; paragraphs?: string[]; list?: string[]; after?: string[] }

// The code of conduct at /code-of-conduct, which hackers agree to when they
// register. A draft: have the organizing team and your faculty advisor review
// it, and check it against St. John's University's own student and event
// policies.
// PLACEHOLDER: add how to reach an organizer during the event (e.g. a phone
// number or a Discord channel), and Public Safety's number if you want it here.
export const codeOfConduct = {
  heading: "Code of Conduct",
  updated: "November 17, 2026",
  intro: [
    "St. John's Hacks is for everyone. We want every hacker, mentor, judge, sponsor, volunteer and organizer to feel welcome and safe, whatever their background, experience, or identity.",
    "Everyone at St. John's Hacks agrees to this code of conduct. It applies at the event, in our online spaces (like our Discord), and at anything connected to the event, such as sponsor sessions and workshops.",
  ],
  sections: [
    {
      heading: "Be excellent to each other",
      list: [
        "Be respectful and kind, especially to beginners. Everyone was new once.",
        "Include people. Help others find a team, and don't leave anyone out.",
        "Respect people's boundaries, privacy and personal space. Ask before taking photos of someone up close.",
        "Look out for each other. If someone seems to need help, check in or tell an organizer.",
      ],
    },
    {
      heading: "What's not okay",
      paragraphs: ["Harassment of any kind isn't tolerated. That includes, but isn't limited to:"],
      list: [
        "Offensive comments about anyone's gender, gender identity or expression, sexual orientation, disability, appearance, body, race, ethnicity, religion, nationality, age, or experience level.",
        "Sexual images, language or behavior in public spaces, talks or projects.",
        "Unwelcome physical contact or sexual attention.",
        "Intimidation, threats, stalking, or following someone.",
        "Photographing or recording someone who has asked you not to.",
        "Repeatedly disrupting talks, workshops or other people's work.",
        "Encouraging any of the above.",
      ],
    },
    {
      heading: "Your project",
      list: [
        "Build something new during the event. You can use open-source code, libraries and APIs, but say so.",
        "Projects can't be hateful, harassing, or made to cause harm.",
        "Follow the law, and the rules of any API or service you use.",
      ],
    },
    {
      heading: "On campus",
      paragraphs: [
        "St. John's Hacks takes place at St. John's University, so the university's rules apply too. Respect the venue and its staff, keep the space clean, and follow organizers' instructions. No alcohol, drugs, or weapons.",
      ],
    },
    {
      heading: "If something happens",
      paragraphs: [
        "If you're being harassed, see someone else being harassed, or have any other concern, tell an organizer right away, or email us. We'll listen, take it seriously, and keep it as private as we can.",
        "In an emergency, call 911 first.",
      ],
    },
    {
      heading: "What happens next",
      paragraphs: [
        "If someone breaks this code of conduct, organizers can take whatever action they think is right. That can include a warning, asking them to leave the event, disqualifying their project, banning them from future events, and contacting the university or the police.",
        "We expect anyone asked to stop a behavior to stop right away.",
      ],
    },
  ] as LegalSection[],
}

export const sponsors = {
  heading: "Sponsors",
  body: "Sponsors help pay for food, prizes, and swag, and they get to meet students who love to build. We'd like to talk if your company wants to get involved.",
  // The scrolling row of sponsor logos, each linking to the sponsor's site.
  // Logos live in website/public/sponsors/. Each card takes the logo's own
  // background color; `fit` is "cover" to fill the card (cropping empty
  // margins) or "contain" to show the whole image, and `zoom` enlarges a
  // logo that sits small in the middle of a big image.
  logos: [
    {
      name: "Maspeth Federal Savings",
      logo: "/sponsors/maspeth-federal-savings.png",
      href: "https://www.maspethfederal.com",
      background: "#ffffff",
      fit: "cover",
      zoom: 1,
    },
    {
      name: "St. John's Collins College of Professional Studies",
      logo: "/sponsors/st-johns-ccps.jpg",
      href: "https://www.stjohns.edu/academics/schools/college-professional-studies",
      background: "#061b2e",
      fit: "contain",
      zoom: 1,
    },
    {
      name: "Headstarter",
      logo: "/sponsors/headstarter.png",
      href: "https://headstarter.co",
      background: "#070b13",
      fit: "cover",
      zoom: 1.8,
    },
    {
      name: "TOLTIQ",
      logo: "/sponsors/toltiq.png",
      href: "https://www.toltiq.com",
      background: "#000204",
      fit: "cover",
      zoom: 1.3,
    },
  ] as {
    name: string
    logo: string | null
    href: string | null
    background: string
    fit: "cover" | "contain"
    zoom: number
  }[],
  contactLabel: "Email us about sponsoring",
  // The same address as the footer's, with the subject filled in.
  contactHref: `mailto:${contact.email}?subject=Sponsoring%20St.%20John%27s%20Hacks`,
}

// PLACEHOLDER
export const faqs = [
  {
    question: "Who can attend?",
    answer:
      "Any college student who's 18 or older by March 13, 2027 can attend, whatever their school, major, or experience.",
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
