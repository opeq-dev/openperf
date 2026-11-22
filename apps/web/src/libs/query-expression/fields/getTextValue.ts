export const getTextValue = (values: Record<string, unknown>, name: string) => {
  const value = values[name];
  return typeof value === "string" ? value : "";
};
