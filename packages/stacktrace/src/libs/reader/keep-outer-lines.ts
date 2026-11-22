const findLineStart = (text: string, lines: number) => {
  let position = 0;

  for (let found = 0; found < lines; found += 1) {
    const lineBreak = text.indexOf("\n", position);

    if (lineBreak === -1) {
      return null;
    }

    position = lineBreak + 1;
  }

  return position;
};

const findLastLinesStart = (text: string, lines: number) => {
  let position = text.length;

  for (let found = 0; found < lines; found += 1) {
    if (position === 0) {
      return null;
    }

    const lineBreak = text.lastIndexOf("\n", position - 1);

    if (lineBreak === -1) {
      return null;
    }

    position = lineBreak;
  }

  return position + 1;
};

export const keepOuterLines = (text: string, maxLines: number) => {
  const headEnd = findLineStart(text, Math.ceil(maxLines / 2));
  const tailStart = findLastLinesStart(text, Math.floor(maxLines / 2));

  return headEnd === null || tailStart === null || tailStart <= headEnd
    ? text
    : `${text.slice(0, headEnd)}${text.slice(tailStart)}`;
};
