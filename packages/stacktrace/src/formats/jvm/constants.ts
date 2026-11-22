export const JVM_CAUSE_PREFIX = "Caused by: ";

export const JVM_FRAME_PATTERN = /^\s*at (\S+)\(([^()]*)\)$/u;

export const JVM_SHARED_FRAMES_PATTERN = /^\s*\.\.\. (\d+) more$/u;

export const JVM_SUPPRESSED_PATTERN = /^\s+Suppressed: /u;

export const JVM_SOURCELESS_FILES: ReadonlySet<string> = new Set([
  "",
  "<generated>",
  "Native Method",
  "Unknown Source",
]);
