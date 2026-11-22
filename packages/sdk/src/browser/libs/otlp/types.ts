export interface OtlpAnyValue {
  arrayValue?: { values: OtlpAnyValue[] };
  boolValue?: boolean;
  doubleValue?: number;
  intValue?: number;
  kvlistValue?: { values: OtlpKeyValue[] };
  stringValue?: string;
}

export interface OtlpKeyValue {
  key: string;
  value: OtlpAnyValue;
}
