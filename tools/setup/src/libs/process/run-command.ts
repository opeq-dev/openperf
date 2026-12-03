interface RunCommandParams {
  command: string[];
  cwd: string;
  onLine?: (line: string) => void;
}

const readLines = async (stream: ReadableStream<Uint8Array>, onLine: (line: string) => void) => {
  const decoder = new TextDecoder();
  let rest = "";

  for await (const chunk of stream) {
    const parts = (rest + decoder.decode(chunk, { stream: true })).split(/\r?\n|\r/u);
    rest = parts.pop() ?? "";
    parts
      .filter((line) => line !== "")
      .forEach((line) => {
        onLine(line);
      });
  }

  if (rest) {
    onLine(rest);
  }
};

export const runCommand = async (params: RunCommandParams) => {
  const lines: string[] = [];
  const collect = (line: string) => {
    lines.push(line);
    params.onLine?.(line);
  };

  try {
    const child = Bun.spawn(params.command, {
      cwd: params.cwd,
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
    });
    const [exitCode] = await Promise.all([
      child.exited,
      readLines(child.stdout, collect),
      readLines(child.stderr, collect),
    ]);

    return { exitCode, lines };
  } catch {
    return { exitCode: 127, lines };
  }
};
