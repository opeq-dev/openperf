import { ARTIFACTS_DIRECTORY } from "../../constants";
import { runCompose } from "./run-compose";

export const stopStack = async () => {
  await Bun.write(
    `${ARTIFACTS_DIRECTORY}/services.log`,
    await runCompose(["logs", "--no-color"]).quiet().text(),
  );
  await runCompose(["down", "--volumes", "--remove-orphans"]);
};
