import { checkAvailability } from "./check-availability";
import type { PostgresHealthClient } from "./types";

export const checkPostgresAvailability = (client: PostgresHealthClient) =>
  checkAvailability({
    check: (signal) => {
      const query = client`SELECT 1`;

      const cancel = () => {
        query.cancel?.();
      };

      signal.addEventListener("abort", cancel, { once: true });
      return Promise.resolve(query).finally(() => signal.removeEventListener("abort", cancel));
    },
  });
