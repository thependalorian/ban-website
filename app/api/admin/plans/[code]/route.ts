import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { memberships, typeDefinition } from "@/db/schema";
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

function validatePlanPatch(b: Record<string, unknown>) {
  const label = b.label !== undefined ? String(b.label).trim() : undefined;
  if (label !== undefined && (!label || label.length > 120)) {
    return { error: "Plan label is required (max 120 characters)." };
  }

  let meta: MembershipPlanMeta | undefined;
  if (b.meta !== undefined || b.applicationTypes !== undefined || b.amountNad !== undefined) {
    const metaRaw = (b.meta && typeof b.meta === "object" ? b.meta : b) as Record<string, unknown>;
    meta = parsePlanMeta({
      application_types: metaRaw.application_types ?? metaRaw.applicationTypes,
      amount_nad: metaRaw.amount_nad ?? metaRaw.amountNad,
      currency_code: metaRaw.currency_code ?? metaRaw.currencyCode,
      cadence: metaRaw.cadence,
      who: metaRaw.who,
      benefits: metaRaw.benefits,
      published: metaRaw.published,
      featured: metaRaw.featured,
      show_price: metaRaw.show_price ?? metaRaw.showPrice,
    });
    const amount = parseFloat(meta.amount_nad);
    if (Number.isNaN(amount) || amount < 0) return { error: "Default fee must be a valid amount." };
    if (meta.application_types.length === 0) {
      return { error: "Select at least one application type." };
    }
  }

  const sortOrder = b.sortOrder !== undefined ? Number(b.sortOrder) : undefined;
  return { value: { label, meta, sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder!) : undefined } };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ code: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { code } = await params;
  try {
    const b = (await request.json()) as Record<string, unknown>;

    if (b.action === "restore") {
      const [existing] = await db
        .select()
        .from(typeDefinition)
        .where(
          and(
            eq(typeDefinition.orgId, BAN_ORG_ID),
            eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
            eq(typeDefinition.code, code),
            isNotNull(typeDefinition.deletedAt),
          ),
        )
        .limit(1);
      if (!existing) return NextResponse.json({ error: "Archived plan not found." }, { status: 404 });
      const [row] = await db
        .update(typeDefinition)
        .set({ deletedAt: null })
        .where(eq(typeDefinition.id, existing.id))
        .returning();
      logger.info("admin.plans.restored", { code });
      return NextResponse.json({ item: row });
    }

    if (b.action === "duplicate") {
      const newCode = String(b.newCode ?? "").trim();
      if (!/^[a-z][a-z0-9_]{1,63}$/.test(newCode)) {
        return NextResponse.json({ error: "New plan code is invalid." }, { status: 400 });
      }
      const [source] = await db
        .select()
        .from(typeDefinition)
        .where(
          and(
            eq(typeDefinition.orgId, BAN_ORG_ID),
            eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
            eq(typeDefinition.code, code),
            isNull(typeDefinition.deletedAt),
          ),
        )
        .limit(1);
      if (!source) return NextResponse.json({ error: "Plan not found." }, { status: 404 });
      const [clash] = await db
        .select({ id: typeDefinition.id })
        .from(typeDefinition)
        .where(
          and(
            eq(typeDefinition.orgId, BAN_ORG_ID),
            eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
            eq(typeDefinition.code, newCode),
            isNull(typeDefinition.deletedAt),
          ),
        )
        .limit(1);
      if (clash) return NextResponse.json({ error: "A plan with this code already exists." }, { status: 409 });
      const [row] = await db
        .insert(typeDefinition)
        .values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          domain: MEMBERSHIP_PLAN_DOMAIN,
          code: newCode,
          label: `${source.label} (copy)`,
          sortOrder: source.sortOrder + 1,
          meta: source.meta ?? {},
        })
        .returning();
      logger.info("admin.plans.duplicated", { from: code, to: newCode });
      return NextResponse.json({ item: row }, { status: 201 });
    }

    const validated = validatePlanPatch(b);
    if ("error" in validated) return NextResponse.json({ error: validated.error }, { status: 400 });

    const [existing] = await db
      .select()
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          eq(typeDefinition.code, code),
          isNull(typeDefinition.deletedAt),
        ),
      )
      .limit(1);
    if (!existing) return NextResponse.json({ error: "Plan not found." }, { status: 404 });

    const patch: Record<string, unknown> = {};
    if (validated.value.label !== undefined) patch.label = validated.value.label;
    if (validated.value.sortOrder !== undefined) patch.sortOrder = validated.value.sortOrder;
    if (validated.value.meta) patch.meta = planToMetaPayload(validated.value.meta);

    const [row] = await db
      .update(typeDefinition)
      .set(patch)
      .where(eq(typeDefinition.id, existing.id))
      .returning();

    logger.info("admin.plans.updated", { code });
    return NextResponse.json({ item: row });
  } catch (error) {
    logger.error("admin.plans.update_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to update plan." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { code } = await params;
  try {
    const [existing] = await db
      .select({ id: typeDefinition.id })
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          eq(typeDefinition.code, code),
          isNull(typeDefinition.deletedAt),
        ),
      )
      .limit(1);
    if (!existing) return NextResponse.json({ error: "Plan not found." }, { status: 404 });

    const [inUse] = await db
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.planCode, code), inArray(memberships.status, ["active", "pending", "lapsed"])))
      .limit(1);
    if (inUse) {
      return NextResponse.json(
        { error: "This plan is referenced by memberships. Cancel those memberships or keep the plan archived." },
        { status: 409 },
      );
    }

    await db
      .update(typeDefinition)
      .set({ deletedAt: new Date() })
      .where(eq(typeDefinition.id, existing.id));

    logger.info("admin.plans.deleted", { code });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("admin.plans.delete_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to delete plan." }, { status: 500 });
  }
}
