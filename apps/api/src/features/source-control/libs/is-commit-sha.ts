export const isCommitSha = (ref: string) => /^[0-9a-f]{40}$/iu.test(ref);
