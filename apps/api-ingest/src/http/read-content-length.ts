export const readContentLength = (request: Request) => {
  const header = request.headers.get("content-length");

  if (header === null || !/^\d+$/u.test(header)) {
    return null;
  }

  const length = Number(header);
  return Number.isSafeInteger(length) ? length : null;
};
