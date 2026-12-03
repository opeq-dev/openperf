import type { HostCheck } from "../../types";
import { runCommand } from "../process";

const DOCKER_HINT =
  "Install Docker with `curl -fsSL https://get.docker.com | sh` and run this command as a user who can reach the Docker daemon (root, or a member of the docker group).";

const hasAvx2 = async () => {
  return (
    process.platform !== "linux" ||
    process.arch !== "x64" ||
    /\bavx2\b/u.test(await Bun.file("/proc/cpuinfo").text())
  );
};

export const checkHost = async (): Promise<HostCheck[]> => {
  const [docker, compose, avx2] = await Promise.all([
    runCommand({ command: ["docker", "version", "--format", "{{.Server.Version}}"], cwd: "/" }),
    runCommand({ command: ["docker", "compose", "version", "--short"], cwd: "/" }),
    hasAvx2(),
  ]);

  return [
    {
      title: "Linux",
      ok: process.platform === "linux",
      hint: "OpenPerf runs on a Linux server.",
    },
    {
      title: "AVX2",
      ok: avx2,
      hint: "ClickHouse needs a CPU with AVX2 on x86_64 hosts.",
    },
    {
      title: `Docker ${docker.lines.at(0) ?? ""}`.trim(),
      ok: docker.exitCode === 0,
      hint: DOCKER_HINT,
    },
    {
      title: `Compose ${compose.lines.at(0) ?? ""}`.trim(),
      ok: compose.exitCode === 0 && Number.parseInt(compose.lines.at(0) ?? "", 10) >= 2,
      hint: "Install the Docker Compose v2 plugin: https://docs.docker.com/compose/install/linux/",
    },
  ];
};
