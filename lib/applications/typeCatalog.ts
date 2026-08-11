import { and, eq, isNull } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/lib/db";
import { typeDefinition } from "@/db/schema";
import { BAN_ORG_ID } from "./tenant";
import { FALLBACK_CATALOG, catalogFromRows, type ApplicationCatalog } from "./catalogShape";

export { FALLBACK_CATALOG, catalogFromRows, CATALOG_DOMAINS, type ApplicationCatalog } from "./catalogShape";

export const loadApplicationCatalog = cache(async (): Promise<ApplicationCatalog> => {
  try {
    const rows = await db
      .select({
        domain: typeDefinition.domain,
        code: typeDefinition.code,
        label: typeDefinition.label,
        sortOrder: typeDefinition.sortOrder,
      })
      .from(typeDefinition)
      .where(and(eq(typeDefinition.orgId, BAN_ORG_ID), isNull(typeDefinition.deletedAt)));
    return catalogFromRows(rows);
  } catch {
    return FALLBACK_CATALOG;
  }
});
