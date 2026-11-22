export interface WaterfallMarker {
  at: number;
  id: string;
  kind: "error" | "log";
}
