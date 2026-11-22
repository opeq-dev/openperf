import { addHook } from "import-in-the-middle";

import { init } from "../../..";

init();
addHook((url) => {
  process.stdout.write(`${url}\n`);
});
