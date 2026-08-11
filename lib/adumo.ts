// Adumo Online gateway configuration. All values come from the environment;
// there are deliberately no committed fallbacks (a known secret would let
// anyone forge webhook tokens and activate memberships without paying).
export type AdumoConfig = {
  merchantId: string;
  applicationId: string;
  jwtSecret: string;
  url: string;
};

export function adumoConfig(): AdumoConfig {
  const merchantId = process.env.ADUMO_MERCHANT_ID;
  const applicationId = process.env.ADUMO_APPLICATION_ID;
  const jwtSecret = process.env.ADUMO_JWT_SECRET;
  if (!merchantId || !applicationId || !jwtSecret) {
    throw new Error("Adumo gateway is not configured (ADUMO_* environment variables missing).");
  }
  return {
    merchantId,
    applicationId,
    jwtSecret,
    url:
      process.env.ADUMO_URL ??
      "https://staging-apiv3.adumoonline.com/product/payment/v1/initialisevirtual",
  };
}
