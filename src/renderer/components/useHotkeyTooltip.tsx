import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { HotkeyAction } from '../../shared/hotkeys';
import { formatHotkeyLabel, hotkeyLabels } from '../lib/hotkeys';
import { animationsEnabled } from '../lib/motion';
import { useAppState } from '../state/AppContext';
import { HotkeyTooltip } from './HotkeyTooltip';

const hoverDelayMs = 500;

/**
 * Props and tooltip for a button that runs `action`. Spread `buttonProps` on
 * the button and render `tooltip` inside it. The tooltip shows after the mouse
 * rests on the button, and not for keyboard focus or touch.
 */
export function useHotkeyTooltip(action: HotkeyAction | undefined) {
  const { settings } = useAppState();
  const tooltipId = useId();
  const delayTimer = useRef<number | undefined>(undefined);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);

  const hide = () => {
    window.clearTimeout(delayTimer.current);
    setAnchor(null);
  };

  useEffect(() => () => window.clearTimeout(delayTimer.current), []);

  const buttonProps = {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse') return;
      const button = event.currentTarget;
      window.clearTimeout(delayTimer.current);
      delayTimer.current = window.setTimeout(
        () => setAnchor(button.getBoundingClientRect()),
        hoverDelayMs,
      );
    },
    onPointerLeave: hide,
    onPointerDown: hide,
    'aria-describedby': anchor ? tooltipId : undefined,
  };

  const tooltip: ReactNode =
    action && settings && anchor ? (
      <HotkeyTooltip
        id={tooltipId}
        anchor={anchor}
        actionLabel={hotkeyLabels[action]}
        keyLabel={formatHotkeyLabel(settings.hotkeys[action])}
        fadeIn={animationsEnabled(settings.animations)}
      />
    ) : null;

  return { buttonProps: action ? buttonProps : {}, tooltip };
}
