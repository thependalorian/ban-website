import {
  ACTIVITY_KINDS,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  CONTRIBUTE_OPTIONS,
  CORPORATE_WHY_JOIN,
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
  type CatalogOption,
} from "./catalog";

export type ApplicationCatalog = {
  entityTypes: CatalogOption[];
  industries: CatalogOption[];
  membershipCategories: CatalogOption[];
  employeeBands: CatalogOption[];
  geographicReach: CatalogOption[];
  yesNoExploring: CatalogOption[];
  corporateWhyJoin: CatalogOption[];
  contribute: CatalogOption[];
  personas: CatalogOption[];
  learnGain: CatalogOption[];
  participation: CatalogOption[];
  nationalities: CatalogOption[];
  activityKinds: CatalogOption[];
  applicationTypes: CatalogOption[];
  applicationStatuses: CatalogOption[];
};

export const CATALOG_DOMAINS = {
  entityType: "entity_type",
  industry: "industry",
  membershipCategory: "membership_category",
  employeeBand: "employee_band",
  geographicReach: "geographic_reach",
  yesNoExploring: "yes_no_exploring",
  corporateWhyJoin: "corporate_why_join",
  contribute: "contribute",
  persona: "persona",
  learnGain: "learn_gain",
  participation: "participation",
  nationality: "nationality",
  activityKind: "activity_kind",
  applicationType: "application_type",
  applicationStatus: "application_status",
} as const;

export function catalogFromRows(
  rows: { domain: string; code: string; label: string; sortOrder: number }[],
): ApplicationCatalog {
  const pick = (domain: string, fallback: readonly CatalogOption[]): CatalogOption[] => {
    const found = rows
      .filter((row) => row.domain === domain)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
    if (found.length === 0) return [...fallback];
    return found.map((row) => ({ code: row.code, label: row.label }));
  };

  return {
    entityTypes: pick(CATALOG_DOMAINS.entityType, ENTITY_TYPES),
    industries: pick(CATALOG_DOMAINS.industry, INDUSTRIES),
    membershipCategories: pick(CATALOG_DOMAINS.membershipCategory, MEMBERSHIP_CATEGORIES),
    employeeBands: pick(CATALOG_DOMAINS.employeeBand, EMPLOYEE_BANDS),
    geographicReach: pick(CATALOG_DOMAINS.geographicReach, GEOGRAPHIC_REACH),
    yesNoExploring: pick(CATALOG_DOMAINS.yesNoExploring, YES_NO_EXPLORING),
    corporateWhyJoin: pick(CATALOG_DOMAINS.corporateWhyJoin, CORPORATE_WHY_JOIN),
    contribute: pick(CATALOG_DOMAINS.contribute, CONTRIBUTE_OPTIONS),
    personas: pick(CATALOG_DOMAINS.persona, PERSONA_OPTIONS),
    learnGain: pick(CATALOG_DOMAINS.learnGain, LEARN_GAIN_OPTIONS),
    participation: pick(CATALOG_DOMAINS.participation, PARTICIPATION_OPTIONS),
    nationalities: pick(CATALOG_DOMAINS.nationality, NATIONALITIES),
    activityKinds: pick(CATALOG_DOMAINS.activityKind, ACTIVITY_KINDS),
    applicationTypes: pick(CATALOG_DOMAINS.applicationType, APPLICATION_TYPES),
    applicationStatuses: pick(CATALOG_DOMAINS.applicationStatus, APPLICATION_STATUSES),
  };
}

export const FALLBACK_CATALOG: ApplicationCatalog = {
  entityTypes: ENTITY_TYPES,
  industries: INDUSTRIES,
  membershipCategories: MEMBERSHIP_CATEGORIES,
  employeeBands: EMPLOYEE_BANDS,
  geographicReach: GEOGRAPHIC_REACH,
  yesNoExploring: YES_NO_EXPLORING,
  corporateWhyJoin: CORPORATE_WHY_JOIN,
  contribute: CONTRIBUTE_OPTIONS,
  personas: PERSONA_OPTIONS,
  learnGain: LEARN_GAIN_OPTIONS,
  participation: PARTICIPATION_OPTIONS,
  nationalities: NATIONALITIES,
  activityKinds: ACTIVITY_KINDS,
  applicationTypes: APPLICATION_TYPES,
  applicationStatuses: APPLICATION_STATUSES,
};
