import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

import { parseCookie } from "@/libs/cookie";

export const readCookie = createIsomorphicFn()
  .server((name: string) => getCookie(name))
  .client((name: string) => parseCookie(document.cookie, name));
