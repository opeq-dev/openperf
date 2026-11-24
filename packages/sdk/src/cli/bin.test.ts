import { describe, expect, it, onTestFinished, vi } from "bun:test";

describe("bin", () => {
  it("should run the command from the process arguments and exit with its code", async () => {
    const { argv } = process;
    const printError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    onTestFinished(() => {
      process.argv = argv;
      process.exitCode = 0;
      printError.mockRestore();
    });
    process.argv = [...argv.slice(0, 2), "releases", "delete"];

    await import("./bin");

    expect(process.exitCode).toBe(1);
    expect(printError).toHaveBeenCalledWith(expect.stringContaining("Usage:"));
  });
});
