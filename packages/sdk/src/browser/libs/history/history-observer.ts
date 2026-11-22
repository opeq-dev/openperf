import { unwrapProperty, wrapProperty } from "../../../core";
import { getRoute } from "./get-route";
import type { NavigationListener } from "./types";

export class HistoryObserver {
  private current = location.href;
  private readonly listeners = new Set<NavigationListener>();
  private readonly notify = (kind: "pop" | "push" | "replace") => {
    const from = getRoute(new URL(this.current));
    this.current = location.href;
    const to = getRoute(new URL(this.current));

    if (from !== to) {
      this.listeners.forEach((listener) => listener({ from, kind, to }));
    }
  };
  private readonly notifyPop = () => this.notify("pop");

  constructor() {
    (["pushState", "replaceState"] as const).forEach((name) => {
      wrapProperty({
        name,
        target: history,
        wrapper: (original) => {
          return (...args: Parameters<History["pushState"]>) => {
            original.apply(history, args);
            this.notify(name === "pushState" ? "push" : "replace");
          };
        },
      });
    });
    addEventListener("popstate", this.notifyPop);
  }

  disconnect(): void {
    unwrapProperty({ name: "pushState", target: history });
    unwrapProperty({ name: "replaceState", target: history });
    removeEventListener("popstate", this.notifyPop);
  }

  subscribe(listener: NavigationListener): void {
    this.listeners.add(listener);
  }
}
