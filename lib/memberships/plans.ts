import { z } from "zod";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { typeDefinition } from "@/db/schema";
import { logger } from "@/lib/logger";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import type { ApplicationTypeCode } from "@/lib/applications/catalog";

export const MEMBERSHIP_PLAN_DOMAIN = "membership_plan";

const planMetaSchema = z.object({
  application_types: z.array(z.enum(["associate", "corporate"])).default([]),
  amount_nad: z.string().default("0.00"),
  currency_code: z.string().default("NAD"),
  cadence: z.string().default("monthly"),
  who: z.string().default(""),
  benefits: z.array(z.string()).default([]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  show_price: z.boolean().default(true),
});

export type MembershipPlanMeta = z.infer<typeof planMetaSchema>;

export type MembershipPlan = {
  id: string;
  code: string;
  label: string;
  sortOrder: number;
  meta: MembershipPlanMeta;
};

/**
 * Minimal fixtures for unit tests / seed generators only.
 * Not marketing content — production reads `type_definition`; public pages use published plans set by admin.
 */
export const FALLBACK_PLANS: MembershipPlan[] = [
  {
    id: "fallback-associate-student",
    code: "associate_student",
    label: "Associate — Student",
    sortOrder: 1,
    meta: {
      application_types: ["associate"],
      amount_nad: "0.00",
      currency_code: "NAD",
      cadence: "monthly",
      who: "",
      benefits: [],
      published: false,
      featured: false,
      show_price: false,
    },
  },
  {
    id: "fallback-associate-standard",
    code: "associate_standard",
    label: "Associate — Individual",
    sortOrder: 2,
    meta: {
      application_types: ["associate"],
      amount_nad: "0.00",
      currency_code: "NAD",
      cadence: "monthly",
      who: "",
      benefits: [],
      published: false,
      featured: false,
      show_price: false,
    },
  },
  {
    id: "fallback-corporate-standard",
    code: "corporate_standard",
    label: "Corporate — Enterprise",
    sortOrder: 4,
    meta: {
      application_types: ["corporate"],
      amount_nad: "0.00",
      currency_code: "NAD",
      cadence: "monthly",
      who: "",
      benefits: [],
      published: false,
      featured: false,
      show_price: false,
    },
  },
];

function rowToPlan(row: {
  id: string;
  code: string;
  label: string;
  sortOrder: number;
  meta: unknown;
}): MembershipPlan {
  const parsed = planMetaSchema.safeParse(row.meta ?? {});
  return {
    id: row.id,
    code: row.code,
    label: row.label,
    sortOrder: row.sortOrder,
    meta: parsed.success ? parsed.data : planMetaSchema.parse({}),
  };
}

export async function loadMembershipPlans(): Promise<MembershipPlan[]> {
  try {
    const rows = await db
      .select({
        id: typeDefinition.id,
        code: typeDefinition.code,
        label: typeDefinition.label,
        sortOrder: typeDefinition.sortOrder,
        meta: typeDefinition.meta,
      })
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          isNull(typeDefinition.deletedAt),
        ),
      )
      .orderBy(asc(typeDefinition.sortOrder));

    if (rows.length === 0) {
      logger.warn("membership_plans.empty");
      return [];
    }
    return rows.map(rowToPlan);
  } catch (error) {
    logger.error("membership_plans.load_failed", { error: String(error) });
    throw error;
  }
}

export function planForCode(plans: MembershipPlan[], code: string | null | undefined): MembershipPlan | undefined {
  if (!code) return undefined;
  return plans.find((p) => p.code === code);
}

export function planLabel(plans: MembershipPlan[], code: string | null | undefined): string {
  return planForCode(plans, code)?.label ?? code ?? "Member";
}

export function plansForApplicationType(
  plans: MembershipPlan[],
  typeCode: ApplicationTypeCode,
): MembershipPlan[] {
  return plans.filter((p) => p.meta.application_types.includes(typeCode));
}

export function publishedPlans(plans: MembershipPlan[]): MembershipPlan[] {
  return plans.filter((p) => p.meta.published);
}

export function planRank(plans: MembershipPlan[], planCode?: string | null): number {
  const plan = planForCode(plans, planCode);
  return plan?.sortOrder ?? 0;
}

export function planAtLeast(
  plans: MembershipPlan[],
  userPlanCode?: string | null,
  minPlanCode?: string | null,
): boolean {
  if (!minPlanCode) return true;
  return planRank(plans, userPlanCode) >= planRank(plans, minPlanCode);
}

export function defaultAmountNad(plan: MembershipPlan): number {
  return Math.round(parseFloat(plan.meta.amount_nad) * 100) / 100;
}

export function formatPlanAmount(plan: MembershipPlan): string {
  const amount = parseFloat(plan.meta.amount_nad);
  if (Number.isNaN(amount)) return plan.meta.amount_nad;
  return `N$${amount.toLocaleString("en-NA", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function validatePlanForApplication(
  plans: MembershipPlan[],
  planCode: string,
  typeCode: ApplicationTypeCode,
): { ok: true; plan: MembershipPlan } | { ok: false; error: string } {
  const plan = planForCode(plans, planCode);
  if (!plan) return { ok: false, error: "Unknown membership plan." };
  if (!plan.meta.application_types.includes(typeCode)) {
    return { ok: false, error: "This plan does not match the application type." };
  }
  return { ok: true, plan };
}

export function parsePlanMeta(raw: unknown): MembershipPlanMeta {
  const parsed = planMetaSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : planMetaSchema.parse({});
}

export function planToMetaPayload(meta: MembershipPlanMeta): Record<string, unknown> {
  return { ...meta };
}
