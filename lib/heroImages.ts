// Curated, verified hero background images (Unsplash). All return 200.
// Rendered under a dark brand scrim by PageHero/FeatureBand, so busy images stay legible.
const u = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=2000&auto=format&fit=crop`;

export const heroImages = {
  default: u("1639762681485-074b7f938ba0"), // abstract blockchain / network
  home: u("1587825140708-dfaf72ae4b04"),
  code: u("1517180102446-f3ece451e9d8"),
  event: u("1540575467063-178a50c2df87"),
  policy: u("1454165804606-c3d57bc86b40"),
  office: u("1497366216548-37526070297c"),
} as const;

// Per resource section hero image.
export const resourceHeroImage: Record<string, string> = {
  press: heroImages.office,
  publications: heroImages.policy,
  webinars: heroImages.code,
};
