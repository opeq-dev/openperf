import { useCopyToClipboard } from "usehooks-ts";

import { toastManager } from "../components/toast";

interface CopyParams {
  description: string;
  title: string;
}

export const useCopy = () => {
  const [, copy] = useCopyToClipboard();

  return (text: string, params: CopyParams) => void copy(text).then(() => toastManager.add(params));
};
