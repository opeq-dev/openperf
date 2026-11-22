export const getXTickIndices = (dataLength: number) => {
  if (!Number.isFinite(dataLength) || dataLength <= 0) {
    return [];
  }

  const count = Math.min(5, Math.floor(dataLength));

  if (count === 1) {
    return [0];
  }

  return Array.from({ length: count }, (_, index) =>
    Math.round((index / (count - 1)) * (Math.floor(dataLength) - 1)),
  );
};
