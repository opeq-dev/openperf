import { attachErrorStatus } from "./attachErrorStatus";
import { client } from "./generated/client.gen";

export const installApiErrorStatus = () => {
  if (!client.interceptors.error.exists(attachErrorStatus)) {
    client.interceptors.error.use(attachErrorStatus);
  }
};
