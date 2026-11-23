export interface ReplayFilter {
  environments?: string[] | undefined;
  from: string;
  outcomes?: ("clean" | "errors")[] | undefined;
  query?: string | undefined;
  to: string;
}
