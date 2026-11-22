export const RUBY_HEADER_PATTERN = /^(\S.*?):(\d+):in [`']([^`']+)[`']: ?(.*)$/su;

export const RUBY_CALLER_PATTERN = /^\s*from (.+?):(\d+)(?::in [`'](.+?)[`']?)?$/su;

export const RUBY_LIBRARY_PATTERN = /\/gems\/|\/lib\/ruby\//u;
