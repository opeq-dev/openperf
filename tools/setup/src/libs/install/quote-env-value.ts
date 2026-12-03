export const quoteEnvValue = (value: string) => `'${value.replaceAll("'", String.raw`\'`)}'`;
