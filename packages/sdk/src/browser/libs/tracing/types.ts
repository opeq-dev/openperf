export type RequestOutcome = { aborted: true } | { errorType: string } | { status: number };

export interface TracedRequest {
  finish(outcome: RequestOutcome): void;
  traceparent: string;
}

export interface VitalsGroup {
  measurements: Map<string, number>;
  softUrl: string | undefined;
}
