export const getCommitTitle = (message: string) => message.split("\n", 1)[0]?.trim() ?? "";
