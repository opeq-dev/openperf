export const parseHttpUrl = (value: unknown): undefined | URL => {
  try {
    const url = new URL(String(value), document.baseURI);
    return ["http:", "https:"].includes(url.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
};
