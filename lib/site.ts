export const site = {
  name: "Blockchain Association of Namibia",
  shortName: "BAN",
  tagline: "The national voice for blockchain in Namibia",
  description:
    "A national non-profit advancing the responsible adoption, understanding, and growth of blockchain technology across Namibia.",
  url: "https://banamibia.org",
  email: "info@banamibia.org",
  location: "Windhoek, Namibia",
  socials: {
    linkedin: "https://www.linkedin.com/company/blockchain-namibia-group/",
    facebook: "https://www.facebook.com/bannamibia",
    instagram: "https://www.instagram.com/blockchainnamibia",
  },
} as const;

export type NavItem = { label: string; href: string };

// Flat, no dropdowns — every destination is a real page with real content.
export const primaryNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "What We Do", href: "/what-we-do" },
  { label: "Membership", href: "/membership" },
  { label: "Events", href: "/events" },
  { label: "News", href: "/news" },
  { label: "Regulation", href: "/regulation" },
];

export const footerNav = {
  Organisation: [
    { label: "About", href: "/about" },
    { label: "What We Do", href: "/what-we-do" },
    { label: "Regulation", href: "/regulation" },
    { label: "Contact", href: "/contact" },
  ],
  "Get Involved": [
    { label: "Membership", href: "/membership" },
    { label: "Events", href: "/events" },
    { label: "News", href: "/news" },
  ],
  Legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Cookies", href: "/cookies" },
    { label: "Disclaimer", href: "/disclaimer" },
  ],
} as const;
