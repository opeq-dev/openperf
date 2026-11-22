export const buildContainsPattern = (text: string) => `%${text.replaceAll(/[\\%_]/gu, "\\$&")}%`;
