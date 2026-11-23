import { createElement } from "react";

import { EXAMPLE_LOADERS } from "@/libs/examples";

import previewStyles from "@/styles/preview.css?url";

const markups = new Map<string, Promise<string>>();

export const renderExampleMarkup = (path: string) => {
  const existing = markups.get(path);

  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const load = EXAMPLE_LOADERS[path];

    if (!import.meta.env.SSR || !load) {
      return "";
    }

    const [{ default: Component }, { renderToStaticMarkup }] = await Promise.all([
      load(),
      import("react-dom/server"),
    ]);
    const paletteAttributes = path.startsWith("foundations/")
      ? ""
      : ' data-accent="cobalt" data-palette="minimal"';

    return `<template shadowrootmode="open"><link rel="stylesheet" href="${previewStyles}"><div data-deft-ssr=""><div data-deft-preview-root=""${paletteAttributes} data-theme="system">${renderToStaticMarkup(createElement(Component))}</div></div></template>`;
  })();

  markups.set(path, promise);

  return promise;
};
