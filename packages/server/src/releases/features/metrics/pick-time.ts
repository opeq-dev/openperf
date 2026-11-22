export const pickTime = (values: readonly (null | string)[], order: "earliest" | "latest") => {
  const sorted = values.filter((value) => value !== null).toSorted();
  return (order === "latest" ? sorted.at(-1) : sorted[0]) ?? null;
};
