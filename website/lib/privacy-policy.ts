// The privacy policy at /privacy, in the team's own words. It should describe
// what the site really does: keep it in step when that changes (registration
// questions, resumes for sponsors, analytics, a new email or hosting
// service), and move `updated` forward.
//
// In the text, **two stars** make words bold and [words](address) make a link
// (components/site/legal-page.tsx draws them).

/** A paragraph, a smaller heading, or a bulleted list. */
export type LegalBlock = string | { subheading: string } | { list: string[] }

export type LegalSection = { heading: string; blocks: LegalBlock[] }

export const privacy: { heading: string; updated: string; intro: LegalBlock[]; sections: LegalSection[] } = {
  heading: "Privacy Policy",
  updated: "December 20, 2026",
  intro: [
    "St. John's Hacks is a free, student-run hackathon held at St. John's University in Queens, New York. We bring students together to learn, build, collaborate, and explore technology.",
    "This Privacy Policy explains what personal information we collect through our website, registration process, and event activities; how we use and protect it; and the choices available to you.",
    "**The short version:** We collect information to organize St. John's Hacks, manage registrations, communicate with participants, and provide a safe and engaging hackathon experience. We do not sell your personal information. We may share certain information with trusted service providers, Major League Hacking (MLH), and event partners as described below. Where optional sharing is involved, we provide appropriate choices and consent options.",
  ],
  sections: [
    {
      heading: "1. Information We Collect",
      blocks: [
        "We collect information you provide directly, information received through sign-in providers, and limited technical information generated when you use our website.",
        { subheading: "Waitlist Information" },
        "When you join our waitlist, we collect:",
        {
          list: [
            "Your name and email address.",
            "The date and time you joined.",
            "Information about whether we have sent your confirmation email.",
          ],
        },
        "We use this information to manage the waitlist and notify you about registration and important event updates.",
        { subheading: "Account Information" },
        "If you create an account using an email address and password, we collect your name, email address, and account information.",
        "Passwords are handled by our authentication provider, Supabase Auth, and are not available to event organizers in readable form.",
        { subheading: "Hackathon Registration" },
        "When you register for St. John's Hacks, we may collect:",
        {
          list: [
            "First and last name.",
            "Email address and phone number.",
            "Age.",
            "School or educational institution.",
            "Level of study, academic year, major, and expected graduation year.",
            "Country of residence.",
            "Programming experience, technical interests, and preferred technologies.",
            "How you heard about the hackathon.",
            "Dietary requirements.",
            "Optional portfolio, GitHub, LinkedIn, or other professional profile links.",
            "Résumé.",
            "Event participation preferences and sponsor challenge interests.",
            "Required acknowledgments, agreements, and consent choices.",
          ],
        },
        "Some information is required to process your registration and meet event participation requirements. Other information is optional and will be identified as such.",
        "We collect age as a number rather than requesting your full date of birth.",
        { subheading: "Optional Demographic Information" },
        "You may be asked optional demographic questions, including:",
        {
          list: [
            "Gender.",
            "Race or ethnicity.",
          ],
        },
        "These questions are voluntary and include a \"Prefer not to say\" option.",
        "We use demographic responses to understand the communities participating in St. John's Hacks and evaluate our outreach and accessibility efforts.",
        "Demographic information is not used to determine whether an applicant is accepted into the hackathon.",
        "When reporting demographic information to sponsors, partners, or the public, we use aggregated results designed not to identify individual participants.",
        { subheading: "Hackathon Projects and Submissions" },
        "If you participate in a hackathon challenge or submit a project, we may collect information such as:",
        {
          list: [
            "Project or team name.",
            "Team members' names.",
            "Project descriptions and technical details.",
            "Repository links, demonstration videos, presentation materials, or project links.",
            "Challenge categories entered.",
            "Judging results and award information.",
          ],
        },
        "Some submissions may be publicly displayed or shared with judges, event partners, or challenge sponsors as part of the hackathon.",
        "We will explain any additional submission requirements or sponsor-specific terms before participants enter the relevant challenge.",
        { subheading: "Automatically Collected Information" },
        "When you visit our website, our hosting, infrastructure, and security providers may process limited technical information, such as:",
        {
          list: [
            "IP address.",
            "Browser and device information.",
            "Pages or resources requested.",
            "Access times.",
            "Authentication session information.",
            "Technical logs used to maintain security, diagnose errors, and prevent misuse.",
          ],
        },
        "We use this information to operate and protect the website.",
      ],
    },
    {
      heading: "2. How We Use Your Information",
      blocks: [
        "We use personal information to:",
        {
          list: [
            "Manage the waitlist and send registration announcements.",
            "Create and maintain participant accounts.",
            "Review applications and communicate registration decisions.",
            "Verify eligibility and manage event attendance.",
            "Send important event communications, including schedules, logistics, announcements, and safety information.",
            "Organize meals, merchandise, workshops, mentorship, and other participant resources.",
            "Facilitate team formation, project submissions, judging, challenges, and prizes.",
            "Coordinate with Major League Hacking and approved event partners.",
            "Evaluate participation, event performance, and community outreach using aggregated information.",
            "Maintain website functionality, prevent spam, and protect participant information.",
            "Respond to questions, requests, and concerns.",
          ],
        },
        "We do not sell personal information.",
        "We do not share participant résumés with sponsors for recruiting purposes without the participant's permission.",
      ],
    },
    {
      heading: "3. Cookies and Website Technologies",
      blocks: [
        "Our website is built using Next.js and uses Supabase for backend services, including database and authentication functionality.",
        "We use authentication-related cookies or similar technologies where necessary to maintain signed-in sessions, protect accounts, and support website functionality.",
        "Our hosting and infrastructure providers may also use technical information needed to deliver and secure the website.",
        "We do not intend to use advertising or cross-site behavioral tracking technologies.",
        "If we introduce analytics, advertising cookies, or additional tracking technologies in the future, we will update this policy and provide appropriate notices and choices where required.",
        "You may be able to control cookies through your browser settings. Disabling essential authentication technologies may prevent certain website features, including account sign-in, from working properly.",
      ],
    },
    {
      heading: "4. Who We Share Information With",
      blocks: [
        "We share personal information only for purposes related to operating the website, organizing the hackathon, supporting participants, administering event programs, or complying with applicable requirements.",
        { subheading: "Website and Technology Providers" },
        "We use third-party services to operate our website and communications, including:",
        "**Supabase:** Provides database, authentication, and related backend services. Participant accounts, registration information, waitlist records, and uploaded files may be processed or stored using Supabase services.",
        "**Resend:** Helps deliver transactional and event-related emails, including confirmations, registration updates, and announcements.",
        "**Website Hosting and Infrastructure Providers:** Process technical information necessary to host, deliver, maintain, and secure our Next.js website.",
        "These providers process information according to their services, contractual terms, and applicable privacy policies.",
        { subheading: "Major League Hacking (MLH)" },
        "St. John's Hacks works with Major League Hacking as part of the 2027 hackathon season.",
        "To meet MLH participation and event administration requirements, we share relevant application and registration information with MLH in accordance with the agreements presented during registration.",
        "This information may be used for event administration, participation eligibility, ranking, and associated account administration, including linked MLH and DEV accounts where applicable.",
        "Participants will be presented with the applicable MLH Code of Conduct, Contest Terms and Conditions, Privacy Policy, and data-sharing authorization during registration.",
        "MLH also provides a separate, optional choice regarding marketing and community communications from MLH and DEV. Declining that optional choice does not prevent participation in St. John's Hacks.",
        "Information received by MLH is governed by its own privacy practices.",
        "You can review the [MLH Privacy Policy](https://www.mlh.com/privacy) for additional information.",
        { subheading: "Sponsors and Event Partners" },
        "Sponsors and partners may help provide prizes, workshops, mentorship, software access, technical challenges, recruiting opportunities, and other event resources.",
        "We distinguish between different types of information sharing.",
        "**Recruiting and Career Opportunities**",
        "If you explicitly opt in, we may share your résumé and relevant professional information with participating sponsors for recruiting purposes.",
        "This may include your:",
        {
          list: [
            "Name and email address.",
            "School and academic information.",
            "Résumé.",
            "Professional or portfolio links provided during registration.",
          ],
        },
        "This sharing is optional and is not required to participate in the hackathon.",
        "**Sponsored Challenges and Prizes**",
        "If you choose to participate in a sponsored challenge, relevant information may be shared with the sponsor or designated judges to administer the challenge, evaluate submissions, confirm eligibility, and distribute prizes.",
        "Depending on the challenge, this may include participant names, team information, project submissions, demonstration links, and necessary contact information.",
        "Any additional sponsor-specific information requirements or terms will be communicated before participation.",
        "We do not automatically provide sponsors with access to the entire registration database.",
        { subheading: "Event Operations" },
        "We may share limited information with service providers supporting event operations.",
        "For example, catering providers may receive aggregated dietary requirements to help plan meals. We do not ordinarily provide individual participant names with dietary counts.",
        "Event staff or authorized university personnel may receive information necessary for safety, attendance management, or event logistics.",
        { subheading: "Legal and Safety Requirements" },
        "We may disclose information when required by law, legal process, or when reasonably necessary to protect the safety, rights, and security of participants, organizers, or others.",
      ],
    },
    {
      heading: "5. Event Photography, Video, and Media",
      blocks: [
        "Photography and video recording may take place during St. John's Hacks.",
        "Event organizers, authorized photographers, and approved partners may capture:",
        {
          list: [
            "General event photography.",
            "Team and group photographs.",
            "Workshop and presentation recordings.",
            "Project demonstrations.",
            "Award announcements.",
            "Optional professional headshots or interviews.",
          ],
        },
        "Selected photographs and recordings may be used to document the event, celebrate participants, and promote current or future St. John's Hacks activities.",
        "These materials may appear on our website, social media channels, event recaps, or other promotional materials.",
        "If you have concerns about appearing in event photography or promotional materials, please contact us at [**stjohnshacks@gmail.com**](mailto:stjohnshacks@gmail.com). We will consider reasonable requests to avoid photographing you or using identifiable images of you.",
        "Individual headshot sessions, testimonials, or other optional promotional activities may involve additional notices or permissions.",
      ],
    },
    {
      heading: "6. Data Retention",
      blocks: [
        "We retain personal information only for as long as reasonably necessary to support the purposes described in this policy.",
        "Our general retention period for waitlist records, accounts, registration information, and uploaded résumés is until you request deletion or 12 months after the event, whichever occurs first, subject to any applicable legal, security, or operational requirements.",
        "Some information may be retained for longer where reasonably necessary to:",
        {
          list: [
            "Comply with applicable laws or legal obligations.",
            "Resolve disputes or investigate security incidents.",
            "Maintain records necessary for event administration or financial accountability.",
            "Preserve limited technical backups under provider retention schedules.",
          ],
        },
        "Aggregated or de-identified information may be retained for historical reporting and future event planning.",
        "Third-party organizations, including MLH and sponsors who lawfully receive information, may follow their own retention policies.",
        "Deleting information from our systems does not automatically delete copies held independently by those organizations.",
      ],
    },
    {
      heading: "7. Your Privacy Choices and Rights",
      blocks: [
        "We want participants to understand and have meaningful control over their personal information.",
        { subheading: "Access and Correction" },
        "You may request access to personal information we maintain about you or ask us to correct inaccurate information.",
        { subheading: "Deletion" },
        "You may request deletion of your account, registration information, résumé, or other personal information we control.",
        "We aim to respond to privacy requests within 30 days, subject to reasonable identity verification and any applicable legal requirements.",
        { subheading: "Event Communications" },
        "You can request to stop receiving nonessential event updates by replying to our emails or contacting us directly.",
        "We may still need to send essential communications related to an active registration, such as important schedule changes, participation decisions, or safety notices.",
        { subheading: "Optional Sponsor Sharing" },
        "If you opt in to résumé sharing with sponsors, you may withdraw your permission by contacting us.",
        "We will stop future sharing of your information for that purpose after processing your request.",
        "Information already provided to a sponsor before your withdrawal may remain subject to that sponsor's privacy practices.",
        { subheading: "MLH Communications" },
        "Optional marketing communications from MLH and DEV are managed separately from St. John's Hacks communications.",
        "Participants can decline the optional marketing checkbox during registration and manage future communications through the applicable organization's unsubscribe or privacy processes.",
        { subheading: "Optional Demographic Questions" },
        "You may choose not to answer optional demographic questions without affecting your eligibility for the hackathon.",
        { subheading: "Contacting Us" },
        "To make a privacy-related request, email [**stjohnshacks@gmail.com**](mailto:stjohnshacks@gmail.com).",
        "For your protection, we may ask you to verify ownership of the email address associated with your account before processing certain requests.",
      ],
    },
    {
      heading: "8. How We Protect Your Information",
      blocks: [
        "We take reasonable technical and organizational measures to protect participant information.",
        "These measures include:",
        {
          list: [
            "Encrypted website connections using HTTPS.",
            "Authentication managed through Supabase Auth.",
            "Password handling that does not expose readable passwords to organizers.",
            "Private storage for uploaded résumés and other nonpublic files.",
            "Access controls intended to limit registration and account information to authorized organizers.",
            "Restricted administrative access based on operational responsibilities.",
            "Monitoring and security measures intended to reduce unauthorized access and misuse.",
          ],
        },
        "Although we work to protect your information, no website, database, or online service can guarantee complete security.",
        "If we become aware of a security incident affecting personal information, we will investigate and provide notifications when required by applicable law.",
      ],
    },
    {
      heading: "9. Age and Eligibility",
      blocks: [
        "St. John's Hacks 2027 welcomes eligible high school and college students who are at least 13 years old on the first day of the event.",
        "Participants under 18 must obtain permission from a parent or legal guardian and complete any additional consent, supervision, or participation requirements established by St. John's Hacks, St. John's University, and Major League Hacking (MLH).",
        "Certain sponsor challenges, prizes, platform benefits, or event activities may have additional age restrictions. Eligibility requirements will be communicated to participants before they participate in those activities.",
        "Our website and registration process are not intended for children under 13, and we do not knowingly collect personal information from them.",
        "If we learn that someone under 13 has provided personal information, we will take appropriate steps to delete it, subject to applicable requirements.",
        "If you believe a child under 13 has submitted personal information, please contact us at [stjohnshacks@gmail.com](mailto:stjohnshacks@gmail.com).",
      ],
    },
    {
      heading: "10. Third-Party Websites and Services",
      blocks: [
        "Our website may link to external websites and services, including sponsor resources, development platforms, social media accounts, project repositories, and MLH services.",
        "These third-party websites operate under their own terms and privacy policies.",
        "We encourage participants to review the privacy practices of external services before creating accounts, sharing information, or participating in activities hosted outside our website.",
        "We are not responsible for the independent privacy practices of third-party services.",
      ],
    },
    {
      heading: "11. Changes to This Privacy Policy",
      blocks: [
        "We may update this Privacy Policy as St. John's Hacks evolves, particularly when introducing new registration features, sponsor activities, technical services, or event programs.",
        "When changes are made, we will update the \"Last updated\" date at the top of this page.",
        "If a change materially affects how we collect, use, or share personal information, we will provide additional notice where appropriate or required by law.",
      ],
    },
    {
      heading: "12. Contact Us",
      blocks: [
        "If you have questions about this Privacy Policy or would like to access, correct, or delete your personal information, please contact:",
        "**St. John's Hacks Organizing Team**",
        "**Email:** [stjohnshacks@gmail.com](mailto:stjohnshacks@gmail.com)",
        "**Website:** [https://www.stjohnshacks.org/](https://www.stjohnshacks.org/)",
        "**Location:** St. John's University, Queens, New York",
        "We appreciate your trust and are committed to creating a safe, welcoming, and transparent experience for everyone participating in St. John's Hacks.",
      ],
    },
  ],
}
