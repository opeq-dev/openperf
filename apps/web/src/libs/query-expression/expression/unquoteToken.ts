export const unquoteToken = (raw: string) => {
  const match = /^"((?:[^"\\]|\\.|\\$)*)"?$/u.exec(raw);
  return match?.[1] === undefined ? raw : match[1].replaceAll(/\\(.?)/gu, "$1");
};
