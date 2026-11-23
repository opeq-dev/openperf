export const formatTimecode = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const parts = [Math.floor((seconds % 3600) / 60), seconds % 60];

  return [...(seconds >= 3600 ? [Math.floor(seconds / 3600)] : []), ...parts]
    .map((part, index) => (index === 0 ? String(part) : String(part).padStart(2, "0")))
    .join(":");
};
