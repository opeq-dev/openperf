import { ensureShadowStyles } from "./ensureShadowStyles";

export const getPortalContainer = (theme: "dark" | "light") => {
  const existing = document.body.querySelector<HTMLDivElement>("[data-deft-portal]");
  const host = existing ?? document.createElement("div");

  host.dataset.deftPortal = "";

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  ensureShadowStyles(shadow);

  let container = shadow.querySelector<HTMLDivElement>("[data-deft-portal-root]");

  if (!container) {
    container = document.createElement("div");
    container.dataset.accent = "cobalt";
    container.dataset.deftPortalRoot = "";
    container.dataset.palette = "minimal";
    shadow.append(container);
  }

  container.dataset.theme = theme;

  if (!existing) {
    document.body.append(host);
  }

  return container;
};
