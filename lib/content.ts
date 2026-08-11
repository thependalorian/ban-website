// Icon keys map to Phosphor icons in components/Icon.tsx
export type Pillar = {
  icon: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  offer: string[];
};

export const pillars: Pillar[] = [
  {
    icon: "graduation",
    slug: "education-awareness",
    title: "Education & Awareness",
    summary:
      "Training programmes, workshops, and public campaigns that build blockchain literacy across Namibia, from students to government officials.",
    body: "We design and deliver practical training and public awareness work that demystifies the technology and equips Namibians with the skills to take part in the global digital economy.",
    offer: [
      "Introductory and intermediate blockchain courses",
      "Workshops for students, professionals, and public officials",
      "Public awareness campaigns and explainer content",
      "Speakers and curricula for partner institutions",
    ],
  },
  {
    icon: "path",
    slug: "skills-talent",
    title: "Skills Development & Talent",
    summary:
      "Structured learning pathways built with universities and training providers, connecting local talent with industry opportunities.",
    body: "We partner with universities, technical colleges, and training providers to grow a pipeline of skilled local talent in blockchain development, smart contracts, and digital assets, then connect that talent with opportunities in the industry.",
    offer: [
      "Learning pathways with universities and colleges",
      "Developer and smart-contract skilling tracks",
      "Talent placement and internship connections",
      "A workforce needs assessment for the sector",
    ],
  },
  {
    icon: "scales",
    slug: "policy-regulation",
    title: "Policy & Regulatory Engagement",
    summary:
      "A trusted advisory partner to government, helping shape clear and forward-thinking regulation for blockchain and digital assets.",
    body: "We engage regulators, ministries, and policymakers to help shape a sound regulatory framework, and to ensure blockchain is understood, appropriately regulated, and recognised as a strategic tool across public institutions.",
    offer: [
      "Advisory input to regulators and ministries",
      "Plain-language guidance on the Virtual Assets Act",
      "Industry position papers and consultations",
      "A forum between the public and private sectors",
    ],
  },
  {
    icon: "rocket",
    slug: "incubation-hub",
    title: "Startup Incubation Hub",
    summary:
      "Mentorship, technical guidance, and structured support for Namibian innovators building blockchain-based solutions.",
    body: "Through mentorship and hands-on support, we help startups refine their ideas, connect with the right networks, and access the resources they need to grow.",
    offer: [
      "Mentorship from experienced practitioners",
      "Technical and product guidance",
      "Introductions to partners and networks",
      "A structured path from idea to launch",
    ],
  },
  {
    icon: "calendar",
    slug: "events-ecosystem",
    title: "Events & Ecosystem Building",
    summary:
      "A flagship annual Blockchain Summit, plus regular meetups, hackathons, and networking that strengthen the local community.",
    body: "We host events that bring together local and international stakeholders, showcase Namibian innovation, and build the relationships that a healthy ecosystem depends on.",
    offer: [
      "The annual Namibia Blockchain Summit",
      "Community meetups and hackathons",
      "Networking across sectors and borders",
      "A stage for local innovation",
    ],
  },
  {
    icon: "globe",
    slug: "international-collaboration",
    title: "International Collaboration",
    summary:
      "Partnerships with global blockchain associations that bring best practice and opportunity to Namibia, and Namibian talent to the world.",
    body: "We work with international associations and organisations to bring global best practice and collaborative projects to Namibia, while positioning Namibian talent and innovation on the international stage.",
    offer: [
      "Partnerships with international associations",
      "Access to global best practice",
      "Cross-border collaboration projects",
      "A platform for Namibian talent abroad",
    ],
  },
];

export const values = [
  { icon: "shield", title: "Integrity", body: "We promote transparent, ethical, and responsible use of blockchain technology." },
  { icon: "users", title: "Inclusivity", body: "We ensure blockchain opportunities and education are accessible to all Namibians." },
  { icon: "lightbulb", title: "Innovation", body: "We champion bold ideas and support the builders driving them forward." },
  { icon: "handshake", title: "Collaboration", body: "We believe progress happens through partnership across sectors, industries, and borders." },
  { icon: "chart", title: "Impact", body: "We measure success by the tangible economic and social value blockchain creates for Namibia." },
] as const;

export type Tier = {
  id: string;
  name: string;
  who: string;
  price: string;
  cadence: string;
  featured?: boolean;
  benefits: string[];
};

export type ApplicationPath = {
  id: "associate" | "corporate";
  href: string;
  rates: { name: string; price: string; cadence: string; featured?: boolean }[];
  categories?: string[];
  benefits: string[];
};

export const tiers: Tier[] = [
  {
    id: "student",
    name: "Student",
    who: "University and college students, recent graduates, and young learners exploring blockchain.",
    price: "N$150",
    cadence: "per month",
    benefits: [
      "Beginner-friendly courses, workshops, and study materials",
      "Discounted or free entry to the annual Blockchain Summit and local events",
      "Mentorship access through the incubation hub network",
      "Eligibility for student hackathons, competitions, and scholarships",
      "Networking with industry professionals and fellow students",
      "A digital membership certificate and community badge",
      "Priority consideration for internships and talent placement",
    ],
  },
  {
    id: "individual",
    name: "Individual",
    who: "Developers, entrepreneurs, freelancers, and professionals engaging with blockchain independently.",
    price: "N$300",
    cadence: "per month",
    featured: true,
    benefits: [
      "Full access to training programmes and skills development resources",
      "Discounted tickets to the annual Blockchain Summit and other events",
      "Access to the startup incubation hub and its networks",
      "Networking with regulators, corporates, and international communities",
      "Opportunities to speak, contribute, or showcase projects at events",
      "Voting rights on association matters, including AGM decisions",
      "Access to job boards and collaboration project listings",
    ],
  },
  {
    id: "corporate",
    name: "Corporate",
    who: "Companies, startups, financial institutions, government agencies, and organisations investing in blockchain.",
    price: "N$1 000",
    cadence: "per month",
    benefits: [
      "Branding and visibility as an official partner at the Summit and events",
      "Access to a vetted pipeline of talent and incubated startups",
      "Direct input into policy engagement and regulatory discussions",
      "Opportunities to co-host workshops or sponsor initiatives",
      "Priority access to international collaboration opportunities",
      "Dedicated networking with regulators and industry leaders",
      "Company profile and thought-leadership features across our channels",
      "Multiple staff seats for training programmes and events",
    ],
  },
];

/** Public apply paths — matches the BAN Jotforms (Associate + Corporate). */
export const applicationPaths: ApplicationPath[] = [
  {
    id: "associate",
    href: "/apply/associate",
    rates: [
      { name: "Student", price: "N$150", cadence: "per month" },
      { name: "Individual", price: "N$300", cadence: "per month", featured: true },
    ],
    benefits: [
      "Courses, workshops, and skills-development resources",
      "Discounted or free entry to the annual Blockchain Summit and local events",
      "Mentorship access through the incubation hub network",
      "Networking with regulators, corporates, and international communities",
      "Eligibility for student hackathons, competitions, and scholarships",
      "A digital membership certificate and community badge",
    ],
  },
  {
    id: "corporate",
    href: "/apply/corporate",
    rates: [{ name: "", price: "N$1 000", cadence: "per month" }],
    categories: ["Startup", "Enterprise", "Corporate Membership"],
    benefits: [
      "Branding and visibility as an official partner at the Summit and events",
      "Access to a vetted pipeline of talent and incubated startups",
      "Direct input into policy engagement and regulatory discussions",
      "Opportunities to co-host workshops or sponsor initiatives",
      "Priority access to international collaboration opportunities",
      "Multiple staff seats for training programmes and events",
    ],
  },
];

// Event and Resource are CMS-backed (lib/cms.ts, db/schema.ts content table).
// The static seed data that used to live here has been superseded by the DB
// and is fetched via lib/cms.ts on /events, /news, and /resources/[section].
export type Event = {
  title: string;
  slug: string;
  when: string;
  where: string;
  kind: string;
  href: string;
  body: string;
};

// Generic resource item — powers News, Press Releases, Publications, Webinars.
export type Resource = {
  title: string;
  slug: string;
  kind: "news" | "press" | "publication" | "webinar";
  author: string;
  published: string;
  summary: string;
  body: string;
  coverUrl?: string | null;
};

export function resourceHref(r: Pick<Resource, "kind" | "slug">) {
  const base = { news: "/news", press: "/resources/press", publication: "/resources/publications", webinar: "/resources/webinars" }[r.kind];
  return `${base}/${r.slug}`;
}

export const resourceMeta: Record<string, { title: string; description: string }> = {
  press: { title: "Press Releases", description: "Official statements from the Blockchain Association of Namibia for media and partners." },
  publications: { title: "Publications", description: "Guides, position papers, and reports from the Blockchain Association of Namibia." },
  webinars: { title: "Webinars", description: "Recorded and upcoming online sessions from the Blockchain Association of Namibia." },
};
