import { ATTR_USER_EMAIL, ATTR_USER_ID, ATTR_USER_NAME } from "@openperf/shared/attributes";

import type { Attributes, User } from "../../types";
import { compactAttributes } from "./compact-attributes";

export const toUserAttributes = (user: User): Attributes => {
  return compactAttributes({
    [ATTR_USER_ID]: user.id,
    [ATTR_USER_EMAIL]: user.email,
    [ATTR_USER_NAME]: user.name,
  });
};
