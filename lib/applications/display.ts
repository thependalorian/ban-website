import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  CONTRIBUTE_OPTIONS,
  CORPORATE_WHY_JOIN,
  DOCUMENT_KINDS,
  EMPLOYEE_BANDS,
  ENTITY_TYPES,
  GEOGRAPHIC_REACH,
  INDUSTRIES,
  LEARN_GAIN_OPTIONS,
  MEMBERSHIP_CATEGORIES,
  NATIONALITIES,
  PARTICIPATION_OPTIONS,
  PERSONA_OPTIONS,
  YES_NO_EXPLORING,
  documentLabel as documentLabelForType,
  labelFor,
  type CatalogOption,
} from "./catalog";
import type { ApplicationAnswers } from "./types";

export function typeLabel(code: string): string {
  return labelFor(APPLICATION_TYPES, code);
}

export function statusLabel(code: string): string {
  return labelFor(APPLICATION_STATUSES, code);
}

export function documentLabel(code: string, typeCode?: string): string {
  if (code === "signature") return "Signature";
  if (code === "application_pack") return "Application pack";
  if (code === "certificate") return "Membership certificate";
  if (code === "receipt") return "Payment receipt";
  if (typeCode === "corporate" || typeCode === "associate") {
    if (code === "identity" || code === "additional") {
      return documentLabelForType(typeCode, code);
    }
  }
  return labelFor(DOCUMENT_KINDS, code);
}

function list(codes: string[] | undefined, options: readonly CatalogOption[]): string {
  return (codes ?? []).map((c) => labelFor(options, c)).join(", ") || "—";
}

export function answerRows(typeCode: string, answers: ApplicationAnswers): { label: string; value: string }[] {
  if (typeCode === "corporate") {
    return [
      { label: "Year established", value: answers.yearEstablished ?? "—" },
      { label: "Business address", value: answers.businessAddress ?? "—" },
      { label: "Website", value: answers.website ?? "—" },
      { label: "Type of entity", value: labelFor(ENTITY_TYPES, answers.entityType) },
      { label: "Industry / sector", value: labelFor(INDUSTRIES, answers.industry) },
      { label: "Membership category", value: labelFor(MEMBERSHIP_CATEGORIES, answers.membershipCategory) },
      { label: "Organisation description", value: answers.organisationDescription ?? "—" },
      { label: "Number of employees", value: labelFor(EMPLOYEE_BANDS, answers.employeeCount) },
      { label: "Geographic reach", value: labelFor(GEOGRAPHIC_REACH, answers.geographicReach) },
      { label: "Blockchain / digital asset involvement", value: labelFor(YES_NO_EXPLORING, answers.blockchainInvolved) },
      { label: "If yes, briefly explain", value: answers.blockchainExplain ?? "—" },
      { label: "Licences / registrations / approvals", value: answers.licences ?? "—" },
      { label: "Why do you want to join BAN?", value: list(answers.whyJoinChoices, CORPORATE_WHY_JOIN) },
      { label: "Other reason for joining", value: answers.whyJoinOther ?? "—" },
      { label: "How can your organization contribute?", value: list(answers.contribute, CONTRIBUTE_OPTIONS) },
      { label: "Other contribution", value: answers.contributeOther ?? "—" },
      { label: "Authorised representative", value: [answers.signatoryFirstName, answers.signatoryLastName].filter(Boolean).join(" ") || "—" },
      { label: "Authorised representative position", value: answers.signatoryPosition ?? "—" },
      { label: "Signature date", value: answers.signedDate ?? "—" },
    ];
  }

  return [
    { label: "ID / passport no.", value: answers.idNumber ?? "—" },
    { label: "Residential address", value: answers.residentialAddress ?? "—" },
    { label: "Academic qualification", value: answers.academicQualification ?? "—" },
    { label: "Occupation / profession", value: answers.occupation ?? "—" },
    { label: "Nationality", value: labelFor(NATIONALITIES, answers.nationality) },
    { label: "Organization / employer", value: answers.employer ?? "—" },
    { label: "What best describes you?", value: labelFor(PERSONA_OPTIONS, answers.persona) },
    { label: "Industry / sector", value: labelFor(INDUSTRIES, answers.industry) },
    { label: "Why would you like to become a member?", value: answers.whyJoin ?? "—" },
    { label: "What would you like to learn or gain?", value: list(answers.learnGain, LEARN_GAIN_OPTIONS) },
    { label: "Other learning option", value: answers.learnGainOther ?? "—" },
    { label: "Participation", value: list(answers.participation, PARTICIPATION_OPTIONS) },
    { label: "Other participation", value: answers.participationOther ?? "—" },
    { label: "Blockchain / digital asset involvement", value: labelFor(YES_NO_EXPLORING, answers.blockchainInvolved) },
    { label: "If yes, briefly explain", value: answers.blockchainExplain ?? "—" },
    { label: "Signature date", value: answers.signedDate ?? "—" },
  ];
}
