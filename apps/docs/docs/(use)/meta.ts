import { defineMeta } from "blume";

export default defineMeta({
  title: "Dashboard",
  display: "flat",
  order: 3,
  pages: ["errors", "performance", "traces-and-logs", "replays", "alerts"],
});
