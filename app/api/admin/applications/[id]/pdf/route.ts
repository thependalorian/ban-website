import { NextResponse } from "next/server";
import { createElement } from "react";
import { renderToStream } from "@react-pdf/renderer";
import { isAdmin } from "@/lib/authz";
import { getApplicationById, listApplicationDocuments } from "@/lib/applications/queries";
import { ApplicationPackPdf } from "@/components/features/applications/ApplicationPackPdf";
import type { ApplicationAnswers } from "@/lib/applications/types";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await params;
  const row = await getApplicationById(id);
  if (!row) return new NextResponse("Not found", { status: 404 });

  const docs = await listApplicationDocuments(row.id);
  const fmt = (d: Date | null) =>
    d
      ? new Date(d).toLocaleDateString("en-NA", { year: "numeric", month: "long", day: "numeric" })
      : null;

  try {
    const element = createElement(ApplicationPackPdf, {
      reference: row.reference,
      typeCode: row.typeCode,
      statusCode: row.statusCode,
      contactName: `${row.contactFirstName} ${row.contactLastName}`,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      contactPosition: row.contactPosition,
      legalName: row.legalName,
      tradingName: row.tradingName,
      registrationNumber: row.registrationNumber,
      signedName: row.signedName,
      signedAt: fmt(row.signedAt),
      proposedAmount: row.proposedAmount,
      currencyCode: row.currencyCode,
      answers: (row.answers ?? {}) as ApplicationAnswers,
      documents: docs.map((d) => ({ typeCode: d.typeCode })),
      createdAt: fmt(row.createdAt) ?? "",
    }) as unknown as Parameters<typeof renderToStream>[0];

    const stream = await renderToStream(element);
    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", `attachment; filename="${row.reference}.pdf"`);
    return new Response(stream as unknown as BodyInit, { headers });
  } catch (error) {
    logger.error("admin.applications.pdf_failed", { error: String(error) });
    return new NextResponse("Failed to generate PDF", { status: 500 });
  }
}
