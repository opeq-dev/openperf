export type NavigationListener = (navigation: Navigation) => void;

interface Navigation {
  from: string;
  kind: "pop" | "push" | "replace";
  to: string;
}
