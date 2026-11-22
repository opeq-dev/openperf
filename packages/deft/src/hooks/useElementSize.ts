import { useLayoutEffect, useRef, useState } from "react";

export const useElementSize = <Element extends HTMLElement>() => {
  const ref = useRef<Element>(null);
  const [size, setSize] = useState({ height: 0, width: 0 });

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setSize({ height: entry.contentRect.height, width: entry.contentRect.width });
      }
    });

    if (ref.current) {
      const { height, width } = ref.current.getBoundingClientRect();
      setSize({ height, width });
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return [ref, size] as const;
};
