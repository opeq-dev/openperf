import { FILTERED } from "./constants";

export const filterCredentials = (address: string): string => {
  const scheme = /^[a-z][a-z0-9+.-]*:\/\//iu.exec(address)?.[0];

  if (scheme === undefined) {
    return address;
  }

  const pathStart = address.indexOf("/", scheme.length);
  const authority = address.slice(scheme.length, pathStart === -1 ? undefined : pathStart);
  const userInfoEnd = authority.lastIndexOf("@");

  if (userInfoEnd === -1) {
    return address;
  }

  return `${scheme}${authority.slice(0, userInfoEnd).includes(":") ? `${FILTERED}:${FILTERED}` : FILTERED}${address.slice(scheme.length + userInfoEnd)}`;
};
