import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 11, color: "#1a1a1a" },
  title: { fontSize: 18, marginBottom: 8 },
  muted: { color: "#555", marginBottom: 16 },
  row: { flexDirection: "row", marginBottom: 6 },
  label: { width: 140, color: "#555" },
  value: { flex: 1 },
});

export function ReceiptPdf(props: {
  reference: string;
  memberName: string;
  planLabel: string;
  amountNad: number;
  paidAt: string;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>BAN membership receipt</Text>
        <Text style={styles.muted}>Blockchain Association of Namibia</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Reference</Text>
          <Text style={styles.value}>{props.reference}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Member</Text>
          <Text style={styles.value}>{props.memberName}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Plan</Text>
          <Text style={styles.value}>{props.planLabel}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.value}>{`NAD ${props.amountNad.toFixed(2)}`}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Paid</Text>
          <Text style={styles.value}>{props.paidAt}</Text>
        </View>
      </Page>
    </Document>
  );
}
