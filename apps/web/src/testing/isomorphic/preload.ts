import { plugin } from "bun";

plugin({
  name: "isomorphic-fn",
  setup(build) {
    build.onLoad({ filter: /\/apps\/web\/src\/.*\.isomorph\.ts$/u }, async ({ path }) => ({
      loader: "ts",
      contents: (await Bun.file(path).text()).replace(
        /(?<=from )"@tanstack\/react-start"(?=;)/u,
        JSON.stringify(Bun.resolveSync("./createIsomorphicFn", import.meta.dir)),
      ),
    }));
  },
});
