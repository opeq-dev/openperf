import { originalPositionFor } from "@jridgewell/trace-mapping";
import {
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { parseStackTrace, type StackFrame } from "@openperf/stacktrace";

import {
  createCulprit,
  createFingerprint,
  type NormalizedError,
  readErrorFrames,
} from "../../../otlp";
import { getSourceMapCandidates } from "./get-source-map-candidates";
import { isNameMappedIn } from "./is-name-mapped-in";
import { normalizeSourcePath } from "./normalize-source-path";
import type { SourceMapResolver } from "./source-map-resolver";
import type { IndexedSourceMap, NameIndex } from "./types";

interface MappedFrame {
  calledName: null | string;
  callee: null | string;
  index: NameIndex;
  location: string;
  source: string;
}

interface PendingError {
  error: NormalizedError;
  frames: StackFrame[];
  version: string;
}

interface SymbolicateErrorsParams {
  errors: NormalizedError[];
  projectId: string;
  resolver: null | SourceMapResolver;
  timeoutMs: number;
}

const toPendingError = (error: NormalizedError): PendingError => {
  const trace = parseStackTrace(
    error.platform === "browser" ? (error.stack ?? "") : "",
    error.resourceAttributes[ATTR_TELEMETRY_SDK_LANGUAGE],
  );

  return {
    error,
    version: error.resourceAttributes[ATTR_SERVICE_VERSION] ?? "",
    frames: [...trace.frames, ...trace.causes.flatMap((cause) => cause.frames)].filter(
      (frame) => frame.line !== null && getSourceMapCandidates(frame.file).length > 0,
    ),
  };
};

const mapFrame = (frame: StackFrame, maps: Map<string, IndexedSourceMap>): MappedFrame | null => {
  const found = getSourceMapCandidates(frame.file)
    .map((candidate) => maps.get(candidate))
    .find((candidate) => candidate !== undefined);

  if (!found || frame.line === null) {
    return null;
  }

  const position = originalPositionFor(found.map, {
    line: frame.line,
    // TODO: JavaScriptCore stacks report 0-based columns, so Safari frames may resolve one token off.
    column: Math.max(0, (frame.column ?? 1) - 1),
  });

  if (!position.source || position.line === null) {
    return null;
  }

  return {
    callee: frame.callee,
    calledName: position.name,
    location: `${normalizeSourcePath(position.source)}:${position.line}:${position.column + 1}`,
    index: found.index,
    source: position.source,
  };
};

const symbolicateError = (
  pending: PendingError,
  maps: Map<string, IndexedSourceMap>,
): NormalizedError => {
  const error = pending.error;

  const mapped = new Map(
    pending.frames.flatMap((frame) => {
      const frameMapped = mapFrame(frame, maps);
      return frameMapped ? [[frame.raw, frameMapped] as const] : [];
    }),
  );

  if (!error.stack || mapped.size === 0) {
    return error;
  }

  const lines = error.stack.split("\n");
  const stack = lines
    .map((line, index) => {
      const frame = mapped.get(line);

      if (!frame) {
        return line;
      }

      const name = mapped.get(lines[index + 1] ?? "")?.calledName;
      const callee =
        name && isNameMappedIn({ index: frame.index, name, source: frame.source })
          ? name
          : frame.callee;

      return `    at ${callee ?? "<anonymous>"} (${frame.location})`;
    })
    .join("\n");

  const explicit = error.attributes[OPENPERF_ATTR.errorFingerprint];
  const frames = readErrorFrames({ resourceAttributes: error.resourceAttributes, stack });

  return {
    ...error,
    stack,
    rawStack: error.stack,
    fingerprint: explicit
      ? error.fingerprint
      : createFingerprint({ type: error.type, message: error.message, stack, frames }),
    culprit: createCulprit({ frames, transaction: error.transaction }),
  };
};

const markUnsymbolicated = (
  error: NormalizedError,
  reason: "source_map_too_large" | "timeout",
): NormalizedError => ({
  ...error,
  attributes: { ...error.attributes, [OPENPERF_ATTR.symbolicationError]: reason },
});

export const symbolicateErrors = async (
  params: SymbolicateErrorsParams,
): Promise<NormalizedError[]> => {
  const resolver = params.resolver;

  if (!resolver) {
    return params.errors;
  }

  const pending = params.errors.map((error) => toPendingError(error));
  const candidates = pending.filter((item) => item.version && item.frames.length > 0);

  if (candidates.length === 0 || !(await resolver.hasSourceMaps(params.projectId))) {
    return params.errors;
  }

  const versions = [...new Set(candidates.map((item) => item.version))];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const mapsByVersion = await Promise.race([
    Promise.all(
      versions.map(
        async (version) =>
          [
            version,
            await resolver.resolve({
              projectId: params.projectId,
              version,
              files: candidates
                .filter((item) => item.version === version)
                .flatMap((item) =>
                  item.frames.flatMap((frame) => getSourceMapCandidates(frame.file)),
                ),
            }),
          ] as const,
      ),
    ).then((entries) => new Map(entries)),
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), params.timeoutMs);
    }),
  ]).finally(() => clearTimeout(timer));

  if (!mapsByVersion) {
    return pending.map((item) =>
      candidates.includes(item) ? markUnsymbolicated(item.error, "timeout") : item.error,
    );
  }

  return pending.map((item) => {
    const resolved = mapsByVersion.get(item.version);

    if (!resolved) {
      return item.error;
    }

    const symbolicated = symbolicateError(item, resolved.maps);

    return item.frames.some((frame) =>
      getSourceMapCandidates(frame.file).some((file) => resolved.oversized.has(file)),
    )
      ? markUnsymbolicated(symbolicated, "source_map_too_large")
      : symbolicated;
  });
};
