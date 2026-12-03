import { buildComposeCommand, readInstall, resolveDirectory } from "../libs/install";

const COMPOSE_ARGS = {
  up: ["up", "-d", "--wait"],
  down: ["down"],
  logs: ["logs", "--tail", "200"],
  status: ["ps"],
};

export const runCompose = async (command: keyof typeof COMPOSE_ARGS, args: string[]) => {
  const flag = args.indexOf("--dir");
  const install = await readInstall(resolveDirectory(flag === -1 ? undefined : args[flag + 1]));

  process.exit(
    await Bun.spawn(
      buildComposeCommand(install, [
        ...COMPOSE_ARGS[command],
        ...(flag === -1 ? args : args.toSpliced(flag, 2)),
      ]),
      { cwd: install.directory, stdio: ["inherit", "inherit", "inherit"] },
    ).exited,
  );
};
