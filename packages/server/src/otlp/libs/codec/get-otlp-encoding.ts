type OtlpEncoding = "json" | "protobuf";

const encodings: Record<string, OtlpEncoding> = {
  "application/json": "json",
  "application/x-protobuf": "protobuf",
  "application/protobuf": "protobuf",
};

export const getOtlpEncoding = (contentType: string): null | OtlpEncoding => {
  return encodings[(contentType.split(";")[0] ?? "").trim().toLowerCase()] ?? null;
};
