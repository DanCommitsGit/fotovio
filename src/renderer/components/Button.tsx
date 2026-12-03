import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import type { HotkeyAction } from '../../shared/hotkeys';
import { releaseFocusAfterMouseClick } from './releaseFocusAfterMouseClick';
import { useHotkeyTooltip } from './useHotkeyTooltip';

type Variant = 'default' | 'keep' | 'trash' | 'primary';

const variantClasses: Record<Variant, string> = {
  default:
    'bg-zinc-200 text-zinc-900 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700',
  primary: 'bg-sky-500 text-white hover:bg-sky-400',
  keep: 'bg-emerald-500 text-white hover:bg-emerald-400',
  trash: 'bg-rose-500 text-white hover:bg-rose-400',
};

export const focusRingClasses =
  'focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** The hotkey action this button runs. Shows its key in a tooltip on hover. */
  hotkeyAction?: HotkeyAction;
  /** Drawn before the label at 16 px in the button's text colour. */
  icon?: LucideIcon;
}

export function Button({
  variant = 'default',
  className = '',
  hotkeyAction,
  icon: Icon,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const { buttonProps, tooltip } = useHotkeyTooltip(hotkeyAction);
  return (
    <button
      {...buttonProps}
      type="button"
      className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${Icon ? 'inline-flex items-center justify-center gap-1.5' : ''} ${variantClasses[variant]} ${focusRingClasses} ${className}`}
      onClick={(event) => {
        releaseFocusAfterMouseClick(event);
        onClick?.(event);
      }}
      {...props}
    >
      {Icon && <Icon size={16} />}
      {children}
      {tooltip}
    </button>
  );
}
