import { TOOL_TEXT_MAX_LENGTH } from "./constants";

export const truncateText = (text: string) => {
  if (text.length <= TOOL_TEXT_MAX_LENGTH) {
    return text;
  }

  return `${text.slice(0, TOOL_TEXT_MAX_LENGTH).replace(/[\uD800-\uDBFF]$/u, "")}… [truncated from ${text.length} characters]`;
};
