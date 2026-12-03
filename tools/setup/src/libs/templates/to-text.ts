export const toText = (content: unknown) => {
  if (typeof content !== "string") {
    throw new TypeError("A stack file was not bundled as text");
  }

  return content;
};
