import { createCn } from "cn/engine";

import tables from "./cnTables.gen";

export const cn = createCn(tables);
