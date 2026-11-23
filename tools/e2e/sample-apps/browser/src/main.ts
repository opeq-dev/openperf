import { init } from "@openperf/sdk/browser";

const params = new URLSearchParams(location.search);
const backendUrl = params.get("backend") ?? "";

init({
  dsn: params.get("dsn") ?? "",
  environment: "e2e",
  release: params.get("release") ?? "",
  replaysSessionSampleRate: Number(params.get("replay") ?? 0),
  tracePropagationTargets: [backendUrl],
});

document.querySelector("#fetch")?.addEventListener("click", () => {
  void fetch(`${backendUrl}/users/${params.get("id")}`);
});

document.querySelector("#throw")?.addEventListener("click", () => {
  throw new Error(`browser thrown ${params.get("id")}`);
});
