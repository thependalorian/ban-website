import { NextResponse } from "next/server";
import { loadApplicationCatalog } from "@/lib/applications/typeCatalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await loadApplicationCatalog();
  return NextResponse.json(catalog);
}
