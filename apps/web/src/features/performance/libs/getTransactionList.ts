import type { Platform } from "@/libs/api";

import { transactionLists } from "../constants";

export const getTransactionList = (platform: Platform) =>
  transactionLists[platform === "browser" ? "browser" : "server"];
