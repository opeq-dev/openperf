import previewStyles from "@/styles/preview.css?url";

const syncShadowGlobals = (sheet: CSSStyleSheet | null) => {
  if (!sheet || document.head.querySelector("[data-deft-shadow-globals]")) {
    return;
  }

  const rules = [...sheet.cssRules]
    .filter((rule) => rule instanceof CSSFontFaceRule || rule.cssText.startsWith("@property "))
    .map((rule) => rule.cssText);

  if (rules.length === 0) {
    return;
  }

  const style = document.createElement("style");

  style.dataset.deftShadowGlobals = "";
  style.textContent = rules.join("\n");
  document.head.append(style);
};

export const ensureShadowStyles = (shadow: ShadowRoot, onReady?: () => void) => {
  const existing = shadow.querySelector<HTMLLinkElement>("link[rel='stylesheet']");

  if (existing) {
    if (existing.sheet) {
      syncShadowGlobals(existing.sheet);
      onReady?.();
    } else {
      existing.addEventListener(
        "load",
        () => {
          syncShadowGlobals(existing.sheet);
          onReady?.();
        },
        { once: true },
      );
    }

    return;
  }

  const link = document.createElement("link");

  link.rel = "stylesheet";
  link.href = previewStyles;
  link.addEventListener(
    "load",
    () => {
      syncShadowGlobals(link.sheet);
      onReady?.();
    },
    { once: true },
  );
  shadow.prepend(link);
};
