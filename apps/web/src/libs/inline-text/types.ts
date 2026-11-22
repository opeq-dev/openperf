export interface InlineTextState {
  draft: string;
  error: string;
  saved: string;
  status: "error" | "idle" | "pending";
}
