// components/portal/CertificateTemplate.tsx
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { brandColors as brand } from '@/lib/brand';

// Register fonts
// NOTE: In a real scenario, you'd need to have the font files available in your project.
// Since I cannot add files, I will reference them, but this will require the user
// to place the font files in the specified path.
// For now, we will rely on default fonts.

// Font.register({
//   family: 'Montserrat',
//   fonts: [
//     { src: '/fonts/Montserrat-Regular.ttf' },
//     { src: '/fonts/Montserrat-Bold.ttf', fontWeight: 'bold' },
//   ],
// });

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontFamily: 'Helvetica', // Fallback font
  },
  border: {
    border: '10px solid ' + brand.blue,
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: brand.charcoal,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: brand.blue,
    marginBottom: 10,
  },
  tier: {
    fontSize: 16,
    fontWeight: 'bold',
    color: brand.charcoal,
    textTransform: 'capitalize',
  },
  date: {
    fontSize: 12,
    marginTop: 30,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 10,
    color: 'grey',
  },
});

const tierLabel: Record<string, string> = {
    student: "Student Member",
    individual: "Individual Member",
    corporate: "Corporate Member",
};

type CertificateProps = {
    userName: string;
    tier: string;
    joinDate: string;
};

export const CertificateTemplate = ({ userName, tier, joinDate }: CertificateProps) => (
  <Document>
    <Page size="A4" orientation="landscape" style={styles.page}>
      <View style={styles.border} fixed />
      <View style={styles.content}>
        {/* I'm assuming a logo exists at this path */}
        <Text style={styles.title}>Certificate of Membership</Text>
        <Text style={styles.subtitle}>This certifies that</Text>
        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.subtitle}>is a valued</Text>
        <Text style={styles.tier}>{tierLabel[tier] ?? tier}</Text>
        <Text style={styles.subtitle}>of the</Text>
        <Text style={styles.name}>Blockchain Association of Namibia</Text>
        <Text style={styles.date}>Member Since: {joinDate}</Text>
      </View>
      <Text style={styles.footer} fixed>
        This certificate is non-transferable and confirms membership status as of the date of issue.
      </Text>
    </Page>
  </Document>
);
