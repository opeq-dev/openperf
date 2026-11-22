import { errorGroup } from "../../../platform/postgres";

export const alertGroupColumns = {
  id: errorGroup.id,
  type: errorGroup.type,
  message: errorGroup.message,
  culprit: errorGroup.culprit,
  level: errorGroup.level,
  status: errorGroup.status,
};
