import { mkdirSync } from "node:fs";

const glob = new Bun.Glob("{apps,packages}/*/coverage/**/lcov.info");
const sections: string[] = [];

for await (const path of glob.scan(".")) {
  const packageRoot = path.split("/coverage/")[0] ?? "";
  const content = await Bun.file(path).text();
  sections.push(content.replaceAll(/^SF:(?!\/)/gmu, `SF:${packageRoot}/`));
}

mkdirSync("coverage", { recursive: true });
await Bun.write("coverage/lcov.info", sections.join(""));
