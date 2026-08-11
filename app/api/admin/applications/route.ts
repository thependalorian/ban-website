import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/authz";
import { listApplications } from "@/lib/applications/queries";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(request.url);
  try {
    const rows = await listApplications({
      statusCode: url.searchParams.get("status") ?? undefined,
      typeCode: url.searchParams.get("type") ?? undefined,
    });
    return NextResponse.json({ applications: rows });
  } catch (error) {
    logger.error("admin.applications.list_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not load applications." }, { status: 500 });
  }
}
