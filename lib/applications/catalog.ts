import { NATIONALITIES } from "./nationalities";

export const APPLICATION_TYPE_CODES = ["corporate", "associate"] as const;
export type ApplicationTypeCode = (typeof APPLICATION_TYPE_CODES)[number];

export const APPLICATION_STATUS_CODES = [
  "draft",
  "submitted",
  "under_review",
  "more_info",
  "approved",
  "rejected",
  "withdrawn",
  "fee_due",
  "activated",
] as const;
export type ApplicationStatusCode = (typeof APPLICATION_STATUS_CODES)[number];

export const CRM_ACTIVITY_CODES = [
  "note",
  "email_logged",
  "call_logged",
  "status_change",
  "document_request",
] as const;
export type CrmActivityCode = (typeof CRM_ACTIVITY_CODES)[number];

export const DOCUMENT_KIND_CODES = [
  "company_registration",
  "identity",
  "company_profile",
  "licence",
  "additional",
] as const;
export type DocumentKindCode = (typeof DOCUMENT_KIND_CODES)[number];

export const TERMINAL_APPLICATION_STATUSES: ApplicationStatusCode[] = [
  "rejected",
  "withdrawn",
  "activated",
];

export type CatalogOption = { code: string; label: string };

export const ENTITY_TYPES: CatalogOption[] = [
  { code: "Private Company", label: "Private Company" },
  { code: "Public Company", label: "Public Company" },
  { code: "Non-Profit Organization", label: "Non-Profit Organization" },
  { code: "Partnership", label: "Partnership" },
  { code: "Sole Proprietorship", label: "Sole Proprietorship" },
  { code: "Cooperative", label: "Cooperative" },
  { code: "Trust", label: "Trust" },
  { code: "Government Entity", label: "Government Entity" },
  { code: "Academic Institution", label: "Academic Institution" },
  { code: "Other", label: "Other" },
];

export const INDUSTRIES: CatalogOption[] = [
  { code: "Financial Services / Banking", label: "Financial Services / Banking" },
  { code: "Fintech", label: "Fintech" },
  { code: "Technology / Software", label: "Technology / Software" },
  { code: "Telecommunications", label: "Telecommunications" },
  { code: "Legal / Professional Services", label: "Legal / Professional Services" },
  { code: "Consulting", label: "Consulting" },
  { code: "Education / Training", label: "Education / Training" },
  { code: "Government / Public Sector", label: "Government / Public Sector" },
  { code: "Energy / Mining", label: "Energy / Mining" },
  { code: "Agriculture", label: "Agriculture" },
  { code: "Healthcare", label: "Healthcare" },
  { code: "Media / Communications", label: "Media / Communications" },
  { code: "Retail / E-commerce", label: "Retail / E-commerce" },
  { code: "Logistics / Supply Chain", label: "Logistics / Supply Chain" },
  { code: "Investment / Venture Capital", label: "Investment / Venture Capital" },
  { code: "Other", label: "Other" },
];

/** Corporate Jotform 262221290379557 — membership category radios. */
export const MEMBERSHIP_CATEGORIES: CatalogOption[] = [
  { code: "Startup", label: "Startup" },
  { code: "Enterprise", label: "Enterprise" },
  { code: "Corporate Membership", label: "Corporate Membership" },
];

/** Corporate Jotform — number of employees radios. */
export const EMPLOYEE_BANDS: CatalogOption[] = [
  { code: "1-10", label: "1-10" },
  { code: "11-50", label: "11-50" },
  { code: "51-250", label: "51-250" },
  { code: "251+", label: "251+" },
];

/** Corporate Jotform — geographic reach radios. */
export const GEOGRAPHIC_REACH: CatalogOption[] = [
  { code: "Namibia", label: "Namibia" },
  { code: "Southern Africa", label: "Southern Africa" },
  { code: "Africa", label: "Africa" },
  { code: "International", label: "International" },
];

/** Both Jotforms — Blockchain/Digital Asset Involvement. */
export const YES_NO_EXPLORING: CatalogOption[] = [
  { code: "Yes", label: "Yes" },
  { code: "No", label: "No" },
  { code: "Exploring", label: "Exploring" },
];

/** Corporate Jotform — Why do you want to join BAN? */
export const CORPORATE_WHY_JOIN: CatalogOption[] = [
  { code: "Industry networking & collaboration", label: "Industry networking & collaboration" },
  { code: "Policy & regulatory engagement", label: "Policy & regulatory engagement" },
  { code: "Blockchain & strategic partnerships", label: "Blockchain & strategic partnerships" },
  { code: "Industry visibility", label: "Industry visibility" },
  { code: "Research & innovation", label: "Research & innovation" },
  { code: "Events & conferences", label: "Events & conferences" },
  { code: "other", label: "Other" },
];

/** Corporate Jotform — How can your organization contribute? */
export const CONTRIBUTE_OPTIONS: CatalogOption[] = [
  { code: "Sponsorship/Funding", label: "Sponsorship/Funding" },
  { code: "Technical Expertise", label: "Technical Expertise" },
  { code: "Education/Training", label: "Education/Training" },
  { code: "Research", label: "Research" },
  { code: "Events/Speakers", label: "Events/Speakers" },
  { code: "Technology/Infrastructure", label: "Technology/Infrastructure" },
  { code: "Mentorship/Talent Development", label: "Mentorship/Talent Development" },
  { code: "Industry Networks", label: "Industry Networks" },
  { code: "other", label: "Other" },
];

/** Associate Jotform 262223840928560 — What best describes you? */
export const PERSONA_OPTIONS: CatalogOption[] = [
  { code: "Student", label: "Student" },
  { code: "Professional", label: "Professional" },
  { code: "Entrepreneur", label: "Entrepreneur" },
  { code: "Academic / Researcher", label: "Academic / Researcher" },
  { code: "Developer / Technologist", label: "Developer / Technologist" },
  { code: "Investor", label: "Investor" },
  { code: "Consultant", label: "Consultant" },
  { code: "Public Sector / Government", label: "Public Sector / Government" },
  { code: "Other", label: "Other" },
];

/** Associate Jotform — What would you like to learn or gain? */
export const LEARN_GAIN_OPTIONS: CatalogOption[] = [
  { code: "Blockchain education and knowledge", label: "Blockchain education and knowledge" },
  { code: "Networking and industry connections", label: "Networking and industry connections" },
  { code: "Workshops, training, and skills development", label: "Workshops, training, and skills development" },
  { code: "Career opportunities", label: "Career opportunities" },
  { code: "Mentorships and professional guidance", label: "Mentorships and professional guidance" },
  { code: "Opportunities to contribute to the blockchain ecosystem", label: "Opportunities to contribute to the blockchain ecosystem" },
  { code: "Access to industry events", label: "Access to industry events" },
  { code: "other", label: "Other" },
];

/** Associate Jotform — Participation (wording taken from the live form). */
export const PARTICIPATION_OPTIONS: CatalogOption[] = [
  { code: "Attend Association events and programs", label: "Attend Association events and programs" },
  { code: "Volunteer at Asssociation Activities", label: "Volunteer at Asssociation Activities" },
  { code: "Share professional knowledge or expertise", label: "Share professional knowledge or expertise" },
  { code: "Participate in research or discussions", label: "Participate in research or discussions" },
  { code: "Support blockchain education", label: "Support blockchain education" },
  { code: "Help with community initiatives", label: "Help with community initiatives" },
  { code: "I am currently exploring how I can contribute", label: "I am currently exploring how I can contribute" },
  { code: "other", label: "Other" },
];

export { NATIONALITIES };

export const CORPORATE_DOCUMENT_KINDS: DocumentKindCode[] = [
  "company_registration",
  "identity",
  "company_profile",
  "licence",
  "additional",
];

export const ASSOCIATE_DOCUMENT_KINDS: DocumentKindCode[] = ["identity", "additional"];

export function documentKindsFor(typeCode: ApplicationTypeCode): DocumentKindCode[] {
  return typeCode === "corporate" ? CORPORATE_DOCUMENT_KINDS : ASSOCIATE_DOCUMENT_KINDS;
}

export function documentLabel(typeCode: ApplicationTypeCode, kind: DocumentKindCode): string {
  if (kind === "identity") {
    return typeCode === "corporate"
      ? "Identification Document (Authorized Person)"
      : "Identification Document";
  }
  if (kind === "additional") {
    return typeCode === "corporate"
      ? "Additional documents requested by BAN"
      : "Additional Documents";
  }
  const labels: Record<DocumentKindCode, string> = {
    company_registration: "Company Registration Document",
    identity: "Identification Document",
    company_profile: "Company Profile",
    licence: "Relevant Licence/Regulatory Documentation (where applicable)",
    additional: "Additional Documents",
  };
  return labels[kind];
}

export function isRequiredDocument(typeCode: ApplicationTypeCode, kind: DocumentKindCode): boolean {
  if (typeCode === "corporate") return kind === "company_registration" || kind === "identity";
  return kind === "identity";
}

export function optionLabel(
  options: readonly CatalogOption[],
  code: string | null | undefined,
): string {
  if (!code) return "";
  return options.find((item) => item.code === code)?.label ?? code;
}

export function optionLabels(
  options: readonly CatalogOption[],
  codes: string[] | null | undefined,
): string {
  if (!codes?.length) return "";
  return codes.map((code) => optionLabel(options, code)).join(", ");
}

export const labelFor = optionLabel;

export const APPLICATION_TYPES: CatalogOption[] = [
  { code: "corporate", label: "Corporate membership" },
  { code: "associate", label: "Associate membership" },
];

export const APPLICATION_STATUSES: CatalogOption[] = [
  { code: "draft", label: "Draft" },
  { code: "submitted", label: "Submitted" },
  { code: "under_review", label: "Under review" },
  { code: "more_info", label: "More information requested" },
  { code: "approved", label: "Approved" },
  { code: "rejected", label: "Rejected" },
  { code: "withdrawn", label: "Withdrawn" },
  { code: "fee_due", label: "Fee due" },
  { code: "activated", label: "Activated" },
];

export const ACTIVITY_KINDS: CatalogOption[] = [
  { code: "note", label: "Note" },
  { code: "email_logged", label: "Email logged" },
  { code: "call_logged", label: "Call logged" },
  { code: "status_change", label: "Status change" },
  { code: "document_request", label: "Document request" },
];

export type DocumentKind = {
  code: DocumentKindCode;
  label: string;
  requiredFor: ApplicationTypeCode[];
};

export const DOCUMENT_KINDS: DocumentKind[] = [
  {
    code: "company_registration",
    label: "Company Registration Document",
    requiredFor: ["corporate"],
  },
  {
    code: "identity",
    label: "Identification Document",
    requiredFor: ["corporate", "associate"],
  },
  {
    code: "company_profile",
    label: "Company Profile",
    requiredFor: [],
  },
  {
    code: "licence",
    label: "Relevant Licence/Regulatory Documentation (where applicable)",
    requiredFor: [],
  },
  {
    code: "additional",
    label: "Additional Documents",
    requiredFor: [],
  },
];

export const PERSONAS = PERSONA_OPTIONS;
export const YES_NO = YES_NO_EXPLORING;
export const CORPORATE_INDUSTRIES = INDUSTRIES;
export const ASSOCIATE_INDUSTRIES = INDUSTRIES;
export const EMPLOYEE_COUNTS = EMPLOYEE_BANDS;

export function requiredDocumentKinds(typeCode: ApplicationTypeCode): DocumentKindCode[] {
  return documentKindsFor(typeCode).filter((kind) => isRequiredDocument(typeCode, kind));
}

export function billingTierFor(
  typeCode: ApplicationTypeCode,
  persona?: string,
): "corporate" | "student" | "individual" {
  if (typeCode === "corporate") return "corporate";
  if (persona === "Student") return "student";
  return "individual";
}

export function proposedAmountFor(typeCode: ApplicationTypeCode, persona?: string): string {
  const tier = billingTierFor(typeCode, persona);
  if (tier === "corporate") return "1000.00";
  if (tier === "student") return "150.00";
  return "300.00";
}
