import { ARTIFACTS_DIRECTORY } from "../../testing/constants";
import { runCompose } from "./run-compose";

export const stopStack = async () => {
  await Bun.write(
    `${ARTIFACTS_DIRECTORY}/services.log`,
    await runCompose(["--profile", "apps", "logs", "--no-color"]).quiet().text(),
  );
  await runCompose([
    "--profile",
    "apps",
    "--profile",
    "tools",
    "down",
    "--volumes",
    "--remove-orphans",
  ]);
};
