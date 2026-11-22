export const JAVASCRIPT_CAUSE_PREFIX = "Caused by: ";

export const V8_FRAME_PATTERN = /^\s*at (?:(.(?:[^ ]| +[^ (])* *) \()?(.+?):(\d+):(\d+)\)?$/su;

export const GECKO_FRAME_PATTERN = /^([^@]+)?@(.+?):(\d+)(?::(\d+))?$/su;

export const JAVASCRIPT_LIBRARY_PATTERN = /node_modules\/|^node:|^internal\//u;

export const BROWSER_EXTENSION_PATTERN =
  /^(?:(?:chrome|moz|safari(?:-web)?)-extension|webkit-masked-url):\/\//u;

export const CALLEE_KEYWORD_PATTERN = /^(?:async[ *]|new )/u;

export const ANONYMOUS_CALLEE_PATTERN = /[</]|^(?:global|module|eval) code$/u;

export const URL_ORIGIN_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/[^/]*/iu;

export const URL_QUERY_PATTERN = /[?#].*$/u;

export const BUILD_HASH_PATTERN = /[.-][0-9a-z]{8,}(?=\.[a-z0-9]{1,7}(?:$|[.?#):]))/giu;
