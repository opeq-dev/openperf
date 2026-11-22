import { ulid } from "ulid";

export const createDsn = () => `opf_${ulid().toLowerCase()}`;
