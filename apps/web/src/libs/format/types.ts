export type DateInput = Date | number;
export type RelativeDisplay = "relative-long" | "relative";

export interface RelativeUnit {
  size: number;
  unit: Intl.RelativeTimeFormatUnit;
}
