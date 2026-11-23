import { PortalContainerContext } from "@openperf/deft";
import {
  type ComponentType,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { EXAMPLE_LOADERS } from "@/libs/examples";

import { ensureShadowStyles } from "./ensureShadowStyles";
import { getPortalContainer } from "./getPortalContainer";
import { renderExampleMarkup } from "./renderExampleMarkup";
import { useDocsTheme } from "./useDocsTheme";

interface ExampleShadowProps {
  path: string;
}

const resolvedExamples = new Map<string, ComponentType>();

const ExampleShadowSsr = ({ path }: ExampleShadowProps) => (
  <div
    className="not-prose"
    dangerouslySetInnerHTML={{ __html: use(renderExampleMarkup(path)) }}
    suppressHydrationWarning={true}
  />
);

const ExampleShadowClient = ({ path }: ExampleShadowProps) => {
  const theme = useDocsTheme();
  const shadowRef = useRef<null | ShadowRoot>(null);
  const [mountNode, setMountNode] = useState<HTMLDivElement | null>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement>();
  const [stylesReady, setStylesReady] = useState(false);
  const [Component, setComponent] = useState<ComponentType | undefined>(() => {
    return resolvedExamples.get(path);
  });

  const attachHost = useCallback((host: HTMLDivElement | null) => {
    if (!host) {
      return;
    }

    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

    shadowRef.current = shadow;

    const currentTheme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    const ssrPreview = shadow.querySelector<HTMLDivElement>(
      "[data-deft-ssr] [data-deft-preview-root]",
    );

    if (ssrPreview) {
      ssrPreview.dataset.theme = currentTheme;
    }

    let root = shadow.querySelector<HTMLDivElement>("[data-deft-mount]");

    if (!root) {
      root = document.createElement("div");
      root.dataset.deftMount = "";
      shadow.append(root);
    }

    ensureShadowStyles(shadow, () => {
      setStylesReady(true);
    });
    setMountNode(root);
    setPortalContainer(getPortalContainer(currentTheme));
  }, []);

  useEffect(() => {
    if (resolvedExamples.has(path)) {
      return undefined;
    }

    let active = true;

    void EXAMPLE_LOADERS[path]?.().then(({ default: Loaded }) => {
      resolvedExamples.set(path, Loaded);

      if (active) {
        setComponent(() => Loaded);
      }
    });

    return () => {
      active = false;
    };
  }, [path]);

  useLayoutEffect(() => {
    if (Component && stylesReady) {
      shadowRef.current?.querySelector("[data-deft-ssr]")?.remove();
    }
  }, [Component, stylesReady]);

  useEffect(() => {
    if (!theme) {
      return;
    }

    getPortalContainer(theme);

    const ssrPreview = shadowRef.current?.querySelector<HTMLDivElement>(
      "[data-deft-ssr] [data-deft-preview-root]",
    );

    if (ssrPreview) {
      ssrPreview.dataset.theme = theme;
    }
  }, [theme]);

  return (
    <div className="not-prose" ref={attachHost} suppressHydrationWarning={true}>
      {mountNode &&
        theme &&
        Component &&
        stylesReady &&
        createPortal(
          <div
            {...(path.startsWith("foundations/")
              ? {}
              : { "data-accent": "cobalt", "data-palette": "minimal" })}
            data-deft-preview-root=""
            data-theme={theme}
          >
            <PortalContainerContext value={portalContainer}>
              <Component />
            </PortalContainerContext>
          </div>,
          mountNode,
        )}
    </div>
  );
};

export const ExampleShadow = ({ path }: ExampleShadowProps) => {
  return import.meta.env.SSR ? (
    <ExampleShadowSsr path={path} />
  ) : (
    <ExampleShadowClient key={path} path={path} />
  );
};
