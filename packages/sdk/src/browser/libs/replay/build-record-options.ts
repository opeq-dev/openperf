import { BLOCK_SELECTOR, MASK_SELECTOR, MEDIA_SELECTORS } from "./constants";
import type { RecordPrivacyOptions, ReplayOptions } from "./types";

export const buildRecordOptions = (options: ReplayOptions): RecordPrivacyOptions => {
  return {
    blockSelector: [
      BLOCK_SELECTOR,
      ...((options.blockAllMedia ?? true) ? MEDIA_SELECTORS : []),
      ...(options.block ?? []),
    ].join(","),
    ...(options.ignore ? { ignoreSelector: options.ignore.join(",") } : {}),
    maskAllInputs: options.maskAllInputs ?? true,
    maskTextSelector:
      (options.maskAllText ?? true) ? "*" : [MASK_SELECTOR, ...(options.mask ?? [])].join(","),
    sampling: { input: "last", mousemove: 50, scroll: 150 },
    slimDOMOptions: "all",
  };
};
