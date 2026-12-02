import type { Theme } from '../../shared/settings';

/** Sets the `dark` class on <html> for the theme. Returns a function that stops following the system. */
export function applyTheme(theme: Theme): () => void {
  const root = document.documentElement;
  if (theme !== 'system') {
    root.classList.toggle('dark', theme === 'dark');
    return () => {};
  }
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const sync = () => root.classList.toggle('dark', query.matches);
  sync();
  query.addEventListener('change', sync);
  return () => query.removeEventListener('change', sync);
}
