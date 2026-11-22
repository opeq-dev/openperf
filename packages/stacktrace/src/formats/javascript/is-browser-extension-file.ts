import { BROWSER_EXTENSION_PATTERN } from "./constants";

export const isBrowserExtensionFile = (file: string) => BROWSER_EXTENSION_PATTERN.test(file);
