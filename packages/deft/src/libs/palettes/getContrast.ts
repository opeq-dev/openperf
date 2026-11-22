const WEIGHTS = [0.2126, 0.7152, 0.0722];

const toLuminance = (hex: string) =>
  WEIGHTS.map((weight, index) => {
    const channel = Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;

    return weight * (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  }).reduce((sum, value) => sum + value, 0);

export const getContrast = (foreground: string, background: string) => {
  const [first, second] = [toLuminance(foreground), toLuminance(background)];

  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};
