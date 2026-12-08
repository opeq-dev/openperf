interface RunCommandParams {
  command: string[];
  cwd: string;
}

const readLines = async (stream: ReadableStream<Uint8Array>, lines: string[]) => {
  const decoder = new TextDecoder();
  let rest = "";

  for await (const chunk of stream) {
    const parts = (rest + decoder.decode(chunk, { stream: true })).split(/\r?\n|\r/u);
    rest = parts.pop() ?? "";
    lines.push(...parts.filter((line) => line !== ""));
  }

  if (rest) {
    lines.push(rest);
  }
};

export const runCommand = async (params: RunCommandParams) => {
  const lines: string[] = [];

  try {
    const child = Bun.spawn(params.command, {
      cwd: params.cwd,
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
    });
    const [exitCode] = await Promise.all([
      child.exited,
      readLines(child.stdout, lines),
      readLines(child.stderr, lines),
    ]);

    return { exitCode, lines };
  } catch {
    return { exitCode: 127, lines };
  }
};
