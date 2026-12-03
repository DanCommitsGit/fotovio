import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const gapFromAnchorPx = 6;
const marginFromWindowPx = 4;

interface HotkeyTooltipProps {
  id: string;
  anchor: DOMRect;
  actionLabel: string;
  keyLabel: string;
  fadeIn: boolean;
}

/** Action name and key in a small box, centred below the anchor or above it when there is no room below. */
export function HotkeyTooltip({
  id,
  anchor,
  actionLabel,
  keyLabel,
  fadeIn,
}: HotkeyTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) return;
    const { width, height } = tooltip.getBoundingClientRect();
    const fitsBelow =
      anchor.bottom + gapFromAnchorPx + height + marginFromWindowPx <=
      window.innerHeight;
    const centredLeft = anchor.left + anchor.width / 2 - width / 2;
    setPosition({
      top: fitsBelow
        ? anchor.bottom + gapFromAnchorPx
        : anchor.top - gapFromAnchorPx - height,
      left: Math.min(
        Math.max(centredLeft, marginFromWindowPx),
        window.innerWidth - width - marginFromWindowPx,
      ),
    });
  }, [anchor]);

  return createPortal(
    <div
      ref={tooltipRef}
      id={id}
      role="tooltip"
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
      className={`pointer-events-none fixed z-50 flex items-center gap-2 rounded-md bg-zinc-900 px-2 py-1 text-xs whitespace-nowrap text-zinc-100 ${
        fadeIn ? 'animate-fade-in' : ''
      }`}
    >
      {actionLabel}
      <kbd className="rounded bg-zinc-700 px-1.5 py-0.5 font-mono">
        {keyLabel}
      </kbd>
    </div>,
    document.body,
  );
}
