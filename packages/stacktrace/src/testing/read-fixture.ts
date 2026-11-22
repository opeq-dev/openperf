export const readFixture = (name: string) => {
  return Bun.file(new URL(`../fixtures/${name}.txt`, import.meta.url)).text();
};
