import { useEffect, useRef, useState } from 'react';
import type { Size } from './editorMath';

/** Tracks the content size of the element that `ref` is attached to. */
export function useElementSize<ElementType extends HTMLElement>() {
  const ref = useRef<ElementType>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}
