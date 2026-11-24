import { DetachedWindowAPI } from "happy-dom";

export const setPageUrl = (url: string) => {
  const happyDOM: unknown = Reflect.get(globalThis, "happyDOM");

  if (happyDOM instanceof DetachedWindowAPI) {
    happyDOM.setURL(url);
  }
};
