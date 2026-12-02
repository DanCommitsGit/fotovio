const focusRing =
  'focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 focus-visible:outline-none';

export const secondaryButtonClass = `rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const primaryButtonClass = `rounded-md bg-sky-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const toggledButtonClass = `rounded-md bg-sky-500 px-3 py-1.5 text-sm text-white hover:bg-sky-400 ${focusRing}`;

export const sliderClass = `w-full accent-sky-500 ${focusRing}`;

export { focusRing };
