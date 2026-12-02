import type { ButtonHTMLAttributes } from 'react';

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
}

export function Button({
  variant = 'default',
  className = '',
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${variantClasses[variant]} ${focusRingClasses} ${className}`}
      onClick={(event) => {
        // A mouse click must not leave focus where Enter or Space would press this button again.
        if (event.detail > 0) event.currentTarget.blur();
        onClick?.(event);
      }}
      {...props}
    />
  );
}
