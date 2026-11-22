import type { QueryParameters, Row } from "../../../platform/clickhouse";

export const createReadStub = (answer: (sql: string) => Row[] = () => []) => {
  const reads: { parameters: QueryParameters | undefined; sql: string }[] = [];

  return {
    reads,
    read: (sql: string, parameters?: QueryParameters) => {
      reads.push({ sql, parameters });
      return Promise.resolve(answer(sql));
    },
  };
};
