import { useAppHotkey } from "./useAppHotkey";

interface UseDetailHotkeysParams {
  onBack: () => void;
  onCopyLink: () => void;
}

export const useDetailHotkeys = ({ onBack, onCopyLink }: UseDetailHotkeysParams) => {
  useAppHotkey({ id: "detail.back", onTrigger: onBack });
  useAppHotkey({ id: "detail.copyLink", onTrigger: onCopyLink });
};
