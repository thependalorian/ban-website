const SIGNATURE_RE = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;

export function dataUrlToImage(dataUrl: string): { buffer: Buffer; mime: string } | null {
  const match = dataUrl.match(SIGNATURE_RE);
  if (!match) return null;
  return { mime: match[1], buffer: Buffer.from(match[2], "base64") };
}

export function answersWithoutSignature<T extends { signatureDataUrl?: string }>(answers: T): T {
  const next = { ...answers };
  delete next.signatureDataUrl;
  return next;
}
