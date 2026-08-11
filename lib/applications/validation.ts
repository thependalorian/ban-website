import { DOCUMENT_KINDS, proposedAmountFor, requiredDocumentKinds, type ApplicationTypeCode, type DocumentKindCode } from "./catalog";
import { FALLBACK_CATALOG, type ApplicationCatalog } from "./catalogShape";
import type { ApplicationPayload, AssociateAnswers, CorporateAnswers } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SIGNATURE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_SIGNATURE_CHARS = 400_000;

function codes(options: readonly { code: string }[]): Set<string> {
  return new Set(options.map((o) => o.code));
}

function trim(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function inSet(value: string, allowed: Set<string>, label: string): string | null {
  if (!allowed.has(value)) return `Please choose a valid ${label}.`;
  return null;
}

function lengthBetween(value: string, min: number, max: number, label: string): string | null {
  if (value.length < min) return `${label} is required.`;
  if (value.length > max) return `${label} is too long.`;
  return null;
}

function optionalLength(value: string, max: number, label: string): string | null {
  if (value && value.length > max) return `${label} is too long.`;
  return null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v)).filter(Boolean);
}

function isApplicationType(value: string): value is ApplicationTypeCode {
  return value === "corporate" || value === "associate";
}

function parseSignedDate(value: string): Date | null {
  if (!DATE_RE.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  const thisYear = new Date().getUTCFullYear();
  if (year < thisYear - 1 || year > thisYear + 1) return null;
  return date;
}

function validateSignature(dataUrl: string): string | null {
  if (!dataUrl) return "Please draw your signature.";
  if (dataUrl.length > MAX_SIGNATURE_CHARS) return "Signature image is too large. Please draw it again.";
  if (!SIGNATURE_RE.test(dataUrl)) return "Please draw your signature.";
  return null;
}

export type ValidatedApplication = Omit<ApplicationPayload, "signedAt"> & {
  proposedAmount: string;
  signedAt: Date;
};

export function validateApplicationPayload(
  raw: Record<string, unknown>,
  uploadedKinds: DocumentKindCode[],
  catalog: ApplicationCatalog = FALLBACK_CATALOG,
): { error: string } | { value: ValidatedApplication } {
  const typeCode = trim(raw.typeCode);
  if (!isApplicationType(typeCode)) {
    return { error: "Please choose a valid membership type." };
  }

  const contactFirstName = trim(raw.contactFirstName);
  const contactLastName = trim(raw.contactLastName);
  const contactEmail = trim(raw.contactEmail).toLowerCase();
  const contactPhone = trim(raw.contactPhone);
  const contactPosition = trim(raw.contactPosition);
  const declarationAccepted = raw.declarationAccepted === true || raw.declarationAccepted === "true";

  const checks = [
    lengthBetween(contactFirstName, 1, 80, "First name"),
    lengthBetween(contactLastName, 1, 80, "Last name"),
    EMAIL_RE.test(contactEmail) ? null : "A valid email address is required.",
    optionalLength(contactPhone, 40, "Phone number"),
    contactPhone && contactPhone.replace(/\D/g, "").length < 7 ? "Please enter a valid phone number." : null,
    typeCode === "corporate" ? lengthBetween(contactPosition, 1, 120, "Position") : optionalLength(contactPosition, 120, "Position"),
    declarationAccepted ? null : "You must accept the declaration to submit.",
  ];
  const first = checks.find(Boolean);
  if (first) return { error: first };

  const answersRaw =
    raw.answers && typeof raw.answers === "object" && !Array.isArray(raw.answers)
      ? (raw.answers as Record<string, unknown>)
      : {};

  const answersResult =
    typeCode === "corporate"
      ? validateCorporateAnswers(answersRaw, catalog)
      : validateAssociateAnswers(answersRaw, catalog);
  if ("error" in answersResult) return answersResult;

  let legalName = trim(raw.legalName);
  let tradingName = trim(raw.tradingName);
  let registrationNumber = trim(raw.registrationNumber);

  if (typeCode === "corporate") {
    const orgChecks = [
      lengthBetween(legalName, 2, 200, "Legal name of entity"),
      optionalLength(tradingName, 200, "Trading name"),
      lengthBetween(registrationNumber, 2, 80, "Registration number"),
    ];
    const orgErr = orgChecks.find(Boolean);
    if (orgErr) return { error: orgErr };
  } else {
    legalName = "";
    tradingName = "";
    registrationNumber = "";
  }

  const missingDocs = requiredDocumentKinds(typeCode).filter((kind) => !uploadedKinds.includes(kind));
  if (missingDocs.length > 0) {
    const labels = missingDocs
      .map((code) => DOCUMENT_KINDS.find((d) => d.code === code)?.label ?? code)
      .join(", ");
    return { error: `Please attach the required document(s): ${labels}.` };
  }

  const extraDocs = uploadedKinds.filter((kind) => !DOCUMENT_KINDS.some((d) => d.code === kind));
  if (extraDocs.length > 0) {
    return { error: "One or more uploaded documents are not a recognised type." };
  }

  const answers = answersResult.answers;
  const persona = typeCode === "associate" ? (answers as AssociateAnswers).persona : undefined;
  const signedName =
    typeCode === "corporate"
      ? `${(answers as CorporateAnswers).signatoryFirstName} ${(answers as CorporateAnswers).signatoryLastName}`.trim()
      : `${contactFirstName} ${contactLastName}`.trim();
  const signedAt = parseSignedDate(answers.signedDate ?? "");
  if (!signedAt) return { error: "Please enter a valid signature date." };

  return {
    value: {
      typeCode,
      contactFirstName,
      contactLastName,
      contactEmail,
      contactPhone: contactPhone || undefined,
      contactPosition: contactPosition || undefined,
      legalName: legalName || undefined,
      tradingName: tradingName || undefined,
      registrationNumber: registrationNumber || undefined,
      answers,
      declarationAccepted: true,
      signedName,
      proposedAmount: proposedAmountFor(typeCode, persona),
      signedAt,
    },
  };
}

function validateSharedInvolvement(raw: Record<string, unknown>, catalog: ApplicationCatalog): string | null {
  const blockchainInvolved = trim(raw.blockchainInvolved);
  const blockchainExplain = trim(raw.blockchainExplain);
  return (
    inSet(blockchainInvolved, codes(catalog.yesNoExploring), "blockchain involvement answer") ??
    (blockchainInvolved === "Yes"
      ? lengthBetween(blockchainExplain, 4, 1500, "Blockchain involvement details")
      : optionalLength(blockchainExplain, 1500, "Blockchain involvement details"))
  );
}

function validateCorporateAnswers(
  raw: Record<string, unknown>,
  catalog: ApplicationCatalog,
): { error: string } | { answers: CorporateAnswers } {
  const yearEstablished = trim(raw.yearEstablished);
  const businessAddress = trim(raw.businessAddress);
  const website = trim(raw.website);
  const entityType = trim(raw.entityType);
  const industry = trim(raw.industry);
  const membershipCategory = trim(raw.membershipCategory);
  const organisationDescription = trim(raw.organisationDescription);
  const employeeCount = trim(raw.employeeCount);
  const geographicReach = trim(raw.geographicReach);
  const blockchainInvolved = trim(raw.blockchainInvolved);
  const blockchainExplain = trim(raw.blockchainExplain);
  const licences = trim(raw.licences);
  const whyJoinChoices = asStringArray(raw.whyJoinChoices);
  const whyJoinOther = trim(raw.whyJoinOther);
  const contribute = asStringArray(raw.contribute);
  const contributeOther = trim(raw.contributeOther);
  const signatoryFirstName = trim(raw.signatoryFirstName);
  const signatoryLastName = trim(raw.signatoryLastName);
  const signatoryPosition = trim(raw.signatoryPosition);
  const signatureDataUrl = trim(raw.signatureDataUrl);
  const signedDate = trim(raw.signedDate);

  const year = Number(yearEstablished);
  const thisYear = new Date().getFullYear();
  const whyJoinSet = codes(catalog.corporateWhyJoin);
  const contributeSet = codes(catalog.contribute);

  const errors = [
    !yearEstablished || year < 1800 || year > thisYear ? "Please enter a valid year established." : null,
    lengthBetween(businessAddress, 8, 400, "Business address"),
    optionalLength(website, 300, "Website"),
    inSet(entityType, codes(catalog.entityTypes), "type of entity"),
    inSet(industry, codes(catalog.industries), "industry"),
    inSet(membershipCategory, codes(catalog.membershipCategories), "membership category"),
    lengthBetween(organisationDescription, 20, 2000, "Organisation description"),
    inSet(employeeCount, codes(catalog.employeeBands), "number of employees"),
    inSet(geographicReach, codes(catalog.geographicReach), "geographic reach"),
    validateSharedInvolvement(raw, catalog),
    optionalLength(licences, 1500, "Licence details"),
    whyJoinChoices.length === 0 ? "Please select at least one reason for joining BAN." : null,
    whyJoinChoices.some((c) => !whyJoinSet.has(c)) ? "Please choose valid reasons for joining." : null,
    whyJoinChoices.includes("other") ? lengthBetween(whyJoinOther, 4, 400, "Other reason for joining") : optionalLength(whyJoinOther, 400, "Other reason for joining"),
    contribute.length === 0 ? "Please select at least one way your organisation can contribute." : null,
    contribute.some((c) => !contributeSet.has(c)) ? "Please choose valid contribution options." : null,
    contribute.includes("other") ? lengthBetween(contributeOther, 4, 400, "Other contribution") : optionalLength(contributeOther, 400, "Other contribution"),
    lengthBetween(signatoryFirstName, 1, 80, "Authorised representative first name"),
    lengthBetween(signatoryLastName, 1, 80, "Authorised representative last name"),
    lengthBetween(signatoryPosition, 1, 120, "Authorised representative position"),
    validateSignature(signatureDataUrl),
    parseSignedDate(signedDate) ? null : "Please enter a valid signature date.",
  ];
  const error = errors.find(Boolean);
  if (error) return { error };

  return {
    answers: {
      yearEstablished,
      businessAddress,
      website: website || undefined,
      entityType,
      industry,
      membershipCategory,
      organisationDescription,
      employeeCount,
      geographicReach,
      blockchainInvolved,
      blockchainExplain: blockchainExplain || undefined,
      licences: licences || undefined,
      whyJoinChoices,
      whyJoinOther: whyJoinOther || undefined,
      contribute,
      contributeOther: contributeOther || undefined,
      signatoryFirstName,
      signatoryLastName,
      signatoryPosition,
      signatureDataUrl,
      signedDate,
    },
  };
}

function validateAssociateAnswers(
  raw: Record<string, unknown>,
  catalog: ApplicationCatalog,
): { error: string } | { answers: AssociateAnswers } {
  const idNumber = trim(raw.idNumber);
  const residentialAddress = trim(raw.residentialAddress);
  const academicQualification = trim(raw.academicQualification);
  const occupation = trim(raw.occupation);
  const nationality = trim(raw.nationality);
  const persona = trim(raw.persona);
  const employer = trim(raw.employer);
  const industry = trim(raw.industry);
  const whyJoin = trim(raw.whyJoin);
  const learnGain = asStringArray(raw.learnGain);
  const learnGainOther = trim(raw.learnGainOther);
  const participation = asStringArray(raw.participation);
  const participationOther = trim(raw.participationOther);
  const blockchainInvolved = trim(raw.blockchainInvolved);
  const blockchainExplain = trim(raw.blockchainExplain);
  const signatureDataUrl = trim(raw.signatureDataUrl);
  const signedDate = trim(raw.signedDate);
  const learnGainSet = codes(catalog.learnGain);
  const participationSet = codes(catalog.participation);

  const errors = [
    lengthBetween(idNumber, 4, 40, "ID or passport number"),
    lengthBetween(residentialAddress, 8, 400, "Residential address"),
    optionalLength(academicQualification, 200, "Academic qualification"),
    lengthBetween(occupation, 2, 160, "Occupation"),
    inSet(nationality, codes(catalog.nationalities), "nationality"),
    inSet(persona, codes(catalog.personas), "description of yourself"),
    optionalLength(employer, 200, "Organisation or employer"),
    inSet(industry, codes(catalog.industries), "industry"),
    lengthBetween(whyJoin, 10, 1500, "Reason for joining"),
    learnGain.length === 0 ? "Please select at least one learning or gain option." : null,
    learnGain.some((c) => !learnGainSet.has(c)) ? "Please choose valid learning options." : null,
    learnGain.includes("other") ? lengthBetween(learnGainOther, 4, 400, "Other learning option") : optionalLength(learnGainOther, 400, "Other learning option"),
    participation.length === 0 ? "Please select at least one participation option." : null,
    participation.some((c) => !participationSet.has(c)) ? "Please choose valid participation options." : null,
    participation.includes("other") ? lengthBetween(participationOther, 4, 400, "Other participation") : optionalLength(participationOther, 400, "Other participation"),
    validateSharedInvolvement(raw, catalog),
    validateSignature(signatureDataUrl),
    parseSignedDate(signedDate) ? null : "Please enter a valid signature date.",
  ];
  const error = errors.find(Boolean);
  if (error) return { error };

  return {
    answers: {
      idNumber,
      residentialAddress,
      academicQualification: academicQualification || undefined,
      occupation,
      nationality,
      persona,
      employer: employer || undefined,
      industry,
      whyJoin,
      learnGain,
      learnGainOther: learnGainOther || undefined,
      participation,
      participationOther: participationOther || undefined,
      blockchainInvolved,
      blockchainExplain: blockchainExplain || undefined,
      signatureDataUrl,
      signedDate,
    },
  };
}

const ERROR_FIELD_RULES: { pattern: RegExp; field: string }[] = [
  { pattern: /authorised representative first/i, field: "signatoryFirstName" },
  { pattern: /authorised representative last/i, field: "signatoryLastName" },
  { pattern: /authorised representative position/i, field: "signatoryPosition" },
  { pattern: /first name/i, field: "contactFirstName" },
  { pattern: /last name/i, field: "contactLastName" },
  { pattern: /email/i, field: "contactEmail" },
  { pattern: /phone/i, field: "contactPhone" },
  { pattern: /^position/i, field: "contactPosition" },
  { pattern: /legal name/i, field: "legalName" },
  { pattern: /registration/i, field: "registrationNumber" },
  { pattern: /year established/i, field: "yearEstablished" },
  { pattern: /business address/i, field: "businessAddress" },
  { pattern: /type of entity/i, field: "entityType" },
  { pattern: /industry/i, field: "industry" },
  { pattern: /membership category/i, field: "membershipCategory" },
  { pattern: /organisation description/i, field: "organisationDescription" },
  { pattern: /employees/i, field: "employeeCount" },
  { pattern: /geographic/i, field: "geographicReach" },
  { pattern: /blockchain involvement details/i, field: "blockchainExplain" },
  { pattern: /blockchain involvement/i, field: "blockchainInvolved" },
  { pattern: /reason for joining BAN|reasons for joining/i, field: "whyJoinChoices" },
  { pattern: /reason for joining/i, field: "whyJoin" },
  { pattern: /other reason/i, field: "whyJoinOther" },
  { pattern: /other contribution/i, field: "contributeOther" },
  { pattern: /contribut/i, field: "contribute" },
  { pattern: /other learning/i, field: "learnGainOther" },
  { pattern: /learning or gain|learning option/i, field: "learnGain" },
  { pattern: /other participation/i, field: "participationOther" },
  { pattern: /participation/i, field: "participation" },
  { pattern: /signature date/i, field: "signedDate" },
  { pattern: /signature/i, field: "signatureDataUrl" },
  { pattern: /id or passport/i, field: "idNumber" },
  { pattern: /residential/i, field: "residentialAddress" },
  { pattern: /occupation/i, field: "occupation" },
  { pattern: /nationality/i, field: "nationality" },
  { pattern: /description of yourself/i, field: "persona" },
  { pattern: /document/i, field: "documents" },
  { pattern: /declaration/i, field: "declarationAccepted" },
];

export function fieldKeyForApplicationError(error: string): string | null {
  for (const rule of ERROR_FIELD_RULES) {
    if (rule.pattern.test(error)) return rule.field;
  }
  return null;
}

export function parsePayloadJson(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}
