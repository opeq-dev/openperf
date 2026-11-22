import {
  ATTR_DB_COLLECTION_NAME,
  ATTR_DB_NAMESPACE,
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_QUERY_SUMMARY,
  ATTR_DB_QUERY_TEXT,
  ATTR_DB_SYSTEM_NAME,
  ATTR_SERVER_ADDRESS,
} from "@openperf/shared/attributes";

const dbHosts: Record<string, string> = {
  postgresql: "postgres.internal",
  mysql: "mysql.internal",
  mongodb: "mongo.internal",
};

const sqlFilters: Record<string, string> = {
  WHERE: " WHERE id = $1",
  MATCH: " WHERE search_vector @@ plainto_tsquery($1)",
};

interface BuildSqlTextParams {
  collection: string;
  filter: string | undefined;
  operation: string;
}

const buildSqlText = ({ operation, collection, filter }: BuildSqlTextParams) => {
  if (operation === "INSERT") {
    return `INSERT INTO ${collection} (id, payload, created_at) VALUES ($1, $2, $3)`;
  }

  if (operation === "UPDATE") {
    return `UPDATE ${collection} SET payload = $1, updated_at = $2 WHERE id = $3`;
  }

  if (operation === "DELETE") {
    return `DELETE FROM ${collection} WHERE id = $1`;
  }

  const where = filter ? sqlFilters[filter] : undefined;
  return `SELECT * FROM ${collection}${where ?? " ORDER BY created_at DESC LIMIT $1"}`;
};

interface BuildDbAttributesParams {
  name: string;
  system: string;
}

export const buildDbAttributes = ({ name, system }: BuildDbAttributesParams) => {
  const [operation = "", collection = "", filter] = name.split(" ");

  return {
    [ATTR_DB_SYSTEM_NAME]: system,
    [ATTR_DB_NAMESPACE]: "shop",
    [ATTR_DB_OPERATION_NAME]: operation,
    [ATTR_DB_COLLECTION_NAME]: collection,
    [ATTR_DB_QUERY_SUMMARY]: name,
    [ATTR_DB_QUERY_TEXT]:
      system === "mongodb"
        ? `{"${operation}":"${collection}","filter":{"_id":"?"}}`
        : buildSqlText({ operation, collection, filter }),
    [ATTR_SERVER_ADDRESS]: dbHosts[system] ?? `${system}.internal`,
  };
};
