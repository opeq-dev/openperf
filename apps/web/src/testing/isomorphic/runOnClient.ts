import { clientEnvironment } from "./clientEnvironment";

export const runOnClient = <Result>(callback: () => Result) =>
  clientEnvironment.run(true, callback);
