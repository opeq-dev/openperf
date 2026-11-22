import { CRAWLER_USER_AGENT_PATTERN, MONITOR_USER_AGENT_PATTERN } from "./constants";

export const isCrawler = (userAgent: null | string) => {
  return (
    userAgent !== null &&
    CRAWLER_USER_AGENT_PATTERN.test(userAgent) &&
    !MONITOR_USER_AGENT_PATTERN.test(userAgent)
  );
};
