const GIT_REF = /^(?![-/])(?!.*(?:\.\.|@\{))[^\s\p{Cc}~^:?*[\\]{1,255}$/u;

export const isGitRef = (ref: string) => GIT_REF.test(ref);
