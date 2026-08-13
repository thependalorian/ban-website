import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { typeDefinition } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { logger } from "@/lib/logger";
import {
  MEMBERSHIP_PLAN_DOMAIN,
  parsePlanMeta,
  planToMetaPayload,
  type MembershipPlanMeta,
} from "@/lib/memberships/plans";

export const dynamic = "force-dynamic";

const CODE_RE = /^[a-z][a-z0-9_]{1,63}$/;

function validatePlanBody(b: Record<string, unknown>, isCreate: boolean) {
  const code = String(b.code ?? "").trim();
  const label = String(b.label ?? "").trim();
  if (isCreate && !CODE_RE.test(code)) {
    return { error: "Plan code must be 2–64 lowercase letters, numbers, or underscores." };
  }
  if (!label || label.length > 120) return { error: "A plan label is required (max 120 characters)." };

  const metaRaw = (b.meta && typeof b.meta === "object" ? b.meta : b) as Record<string, unknown>;
  const meta: MembershipPlanMeta = parsePlanMeta({
    application_types: metaRaw.application_types ?? metaRaw.applicationTypes,
    amount_nad: String(metaRaw.amount_nad ?? metaRaw.amountNad ?? "0.00"),
    currency_code: String(metaRaw.currency_code ?? metaRaw.currencyCode ?? "NAD"),
    cadence: String(metaRaw.cadence ?? "monthly"),
    who: String(metaRaw.who ?? ""),
    benefits: Array.isArray(metaRaw.benefits) ? metaRaw.benefits.map(String) : [],
    published: metaRaw.published === true || metaRaw.published === "true",
    featured: metaRaw.featured === true || metaRaw.featured === "true",
    show_price: metaRaw.show_price !== false && metaRaw.showPrice !== false,
  });

  const amount = parseFloat(meta.amount_nad);
  if (Number.isNaN(amount) || amount < 0) return { error: "Default fee must be a valid amount." };
  if (meta.application_types.length === 0) {
    return { error: "Select at least one application type (Associate or Corporate)." };
  }

  const sortOrder = Number(b.sortOrder ?? b.sort_order ?? 0);
  return {
    value: {
      code,
      label,
      meta,
      sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
    },
  };
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const rows = await db
      .select()
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          isNull(typeDefinition.deletedAt),
        ),
      )
      .orderBy(asc(typeDefinition.sortOrder));

    return NextResponse.json({ items: rows });
  } catch (error) {
    logger.error("admin.plans.list_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to load plans." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const b = (await request.json()) as Record<string, unknown>;
    const validated = validatePlanBody(b, true);
    if ("error" in validated) return NextResponse.json({ error: validated.error }, { status: 400 });

    const [existing] = await db
      .select({ id: typeDefinition.id })
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          eq(typeDefinition.code, validated.value.code),
          isNull(typeDefinition.deletedAt),
        ),
      )
      .limit(1);
    if (existing) return NextResponse.json({ error: "A plan with this code already exists." }, { status: 409 });

    const [row] = await db
      .insert(typeDefinition)
      .values({
        id: randomUUID(),
        orgId: BAN_ORG_ID,
        domain: MEMBERSHIP_PLAN_DOMAIN,
        code: validated.value.code,
        label: validated.value.label,
        sortOrder: validated.value.sortOrder,
        meta: planToMetaPayload(validated.value.meta),
      })
      .returning();

    logger.info("admin.plans.created", { code: row.code });
    return NextResponse.json({ item: row }, { status: 201 });
  } catch (error) {
    logger.error("admin.plans.create_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to create plan." }, { status: 500 });
  }
}
