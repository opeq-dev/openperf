import {
  ATTR_SERVER_ADDRESS,
  ATTR_URL_PATH,
  ATTR_URL_QUERY,
  ATTR_URL_SCHEME,
} from "@opentelemetry/semantic-conventions";

export const toUrlAttributes = (url: URL): Record<string, string> => {
  return {
    [ATTR_SERVER_ADDRESS]: url.hostname,
    [ATTR_URL_PATH]: url.pathname,
    [ATTR_URL_QUERY]: url.search.slice(1),
    [ATTR_URL_SCHEME]: url.protocol.slice(0, -1),
  };
};
