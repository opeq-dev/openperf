export const getListValue = (values: Record<string, unknown>, name: string) => {
  const value = values[name];
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
};
