import { PayloadError } from "../../../platform/payload";
import type { OtlpLimits } from "./types";

interface OversizedOtlpBodyErrorParams {
  kind: keyof OtlpLimits;
  limit: number;
}

export class OversizedOtlpBodyError extends PayloadError {
  constructor({ kind, limit }: OversizedOtlpBodyErrorParams) {
    super({ reason: "too_large", message: `OTLP payload holds more than ${limit} ${kind}` });
  }
}
