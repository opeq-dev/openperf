import { useEffect, useRef, useState } from "react";

import { PREVIEW_ROUTE } from "@/constants";

import { useDocsTheme } from "./useDocsTheme";

interface ExampleFrameProps {
  height?: number;
  path: string;
  wide?: boolean;
}

const WIDE_WIDTH = 960;

export const ExampleFrame = ({ height, path, wide = false }: ExampleFrameProps) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(96);
  const [scale, setScale] = useState(1);
  const theme = useDocsTheme();

  useEffect(() => {
    const root = frame.current?.contentDocument?.documentElement;

    if (root && theme) {
      root.dataset.theme = theme;
    }
  }, [theme]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, (entry?.contentRect.width ?? WIDE_WIDTH) / WIDE_WIDTH));
    });

    if (wide && container.current) {
      observer.observe(container.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [wide]);

  return (
    <div
      className="overflow-hidden"
      ref={container}
      style={{ height: (height ?? contentHeight) * scale }}
    >
      <iframe
        className="block origin-top-left"
        loading="lazy"
        onLoad={(event) => {
          const { body } = event.currentTarget.contentDocument ?? {};

          if (!body || height) {
            return;
          }

          new ResizeObserver(() => {
            setContentHeight(body.offsetHeight);
          }).observe(body);
        }}
        ref={frame}
        src={theme && `${PREVIEW_ROUTE}/${path}?theme=${theme}`}
        style={{
          height: height ?? contentHeight,
          transform: `scale(${scale})`,
          width: wide ? WIDE_WIDTH : "100%",
        }}
        title={path}
      />
    </div>
  );
};
