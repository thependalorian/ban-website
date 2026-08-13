import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { brandColors as brand } from "@/lib/brand";
import { answerRows, documentLabel, statusLabel, typeLabel } from "@/lib/applications/display";
import type { ApplicationAnswers } from "@/lib/applications/types";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10, color: brand.charcoal },
  title: { fontSize: 18, fontWeight: "bold", color: brand.blue, marginBottom: 4 },
  subtitle: { fontSize: 11, marginBottom: 16 },
  section: { marginTop: 12, marginBottom: 4, fontSize: 12, fontWeight: "bold" },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 160, fontWeight: "bold" },
  value: { flex: 1 },
  footer: { position: "absolute", bottom: 28, left: 40, right: 40, fontSize: 8, color: "#666" },
});

type Props = {
  reference: string;
  typeCode: string;
  statusCode: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  contactPosition: string | null;
  legalName: string | null;
  tradingName: string | null;
  registrationNumber: string | null;
  signedName: string | null;
  signedAt: string | null;
  proposedAmount: string | null;
  planLabel: string | null;
  currencyCode: string;
  answers: ApplicationAnswers;
  documents: { typeCode: string }[];
  createdAt: string;
};

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
    </View>
  );
}

export function ApplicationPackPdf(props: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>BAN membership application</Text>
        <Text style={styles.subtitle}>
          {typeLabel(props.typeCode)} · {props.reference} · {statusLabel(props.statusCode)}
        </Text>

        <Text style={styles.section}>Applicant</Text>
        <Line label="Name" value={props.contactName} />
        <Line label="Email" value={props.contactEmail} />
        <Line label="Phone" value={props.contactPhone ?? "—"} />
        <Line label="Position" value={props.contactPosition ?? "—"} />
        <Line label="Legal name" value={props.legalName ?? "—"} />
        <Line label="Trading name" value={props.tradingName ?? "—"} />
        <Line label="Registration number" value={props.registrationNumber ?? "—"} />
        <Line label="Membership plan" value={props.planLabel ?? "—"} />
        <Line label="Proposed fee" value={props.proposedAmount ? `${props.currencyCode} ${props.proposedAmount}` : "—"} />
        <Line label="Submitted" value={props.createdAt} />

        <Text style={styles.section}>Application details</Text>
        {answerRows(props.typeCode, props.answers).map((row) => (
          <Line key={row.label} label={row.label} value={row.value} />
        ))}

        <Text style={styles.section}>Declaration</Text>
        <Line label="Signed by" value={props.signedName ?? "—"} />
        <Line label="Signed at" value={props.signedAt ?? "—"} />
        {props.answers.signatureDataUrl ? (
          <View style={{ marginTop: 8 }}>
            <Text style={styles.label}>Signature</Text>
            <Image src={props.answers.signatureDataUrl} style={{ width: 180, height: 66, marginTop: 4 }} />
          </View>
        ) : null}

        <Text style={styles.section}>Documents on file</Text>
        {props.documents.length === 0 ? (
          <Text>None</Text>
        ) : (
          props.documents.map((d) => (
            <Text key={d.typeCode} style={{ marginBottom: 2 }}>
              • {documentLabel(d.typeCode, props.typeCode)}
            </Text>
          ))
        )}

        <Text style={styles.footer}>
          Blockchain Association of Namibia — application pack. Membership is not a licence, endorsement, or virtual-asset
          product. Generated for internal review and print.
        </Text>
      </Page>
    </Document>
  );
}
