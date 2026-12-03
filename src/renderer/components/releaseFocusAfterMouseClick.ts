import type { MouseEvent } from 'react';

/**
 * Blurs a button that a mouse click just activated, so Enter and Space do not
 * press it again. A click from the keyboard has `detail` 0 and keeps focus.
 */
export function releaseFocusAfterMouseClick(
  event: MouseEvent<HTMLElement>,
): void {
  if (event.detail > 0) event.currentTarget.blur();
}
