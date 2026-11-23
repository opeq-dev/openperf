export const getHttpUrl = (value: string | undefined): string | undefined => {
  return value && /^https?:\/\//iu.test(value) ? value : undefined;
};
