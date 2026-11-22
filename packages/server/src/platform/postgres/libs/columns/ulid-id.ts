import { text } from "drizzle-orm/pg-core";
import { ulid } from "ulid";

export const ulidId = text("id")
  .primaryKey()
  .$defaultFn(() => ulid());
