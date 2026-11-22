export const toLocationSignature = (name: string, file: string) => {
  return `${name}@${file}`
    .replaceAll(/[0-9a-f]{8}-[0-9a-f-]{27,}/giu, "<uuid>")
    .replaceAll(/0x[0-9a-f]+/giu, "<hex>")
    .replaceAll(/\b\d{2,}\b/gu, "<number>");
};
