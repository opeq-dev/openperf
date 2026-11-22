import type { Cursor } from "./types";

export const encodeCursor = ({ us, id }: Cursor): string => {
  return Buffer.from(JSON.stringify({ us: us.toString(), id })).toString("base64url");
};
