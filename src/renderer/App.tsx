import { useEffect, useState } from 'react';
import type { LibraryScan } from '../shared/ipc-contract';
import type { Settings } from '../shared/settings';
import { applyTheme } from './lib/theme';

export function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [scan, setScan] = useState<LibraryScan | null>(null);

  useEffect(() => {
    void window.fotovio.settings.get().then(setSettings);
  }, []);

  useEffect(() => {
    if (!settings) return;
    return applyTheme(settings.theme);
  }, [settings?.theme]);

  useEffect(() => {
    if (!settings?.sourceFolder) return;
    void window.fotovio.library.scan().then(setScan);
  }, [settings?.sourceFolder]);

  if (!settings) return null;

  if (!settings.sourceFolder) {
    return (
      <div className="flex h-full items-center justify-center">
        <button
          type="button"
          className="rounded-md bg-sky-500 px-5 py-2.5 font-medium text-white hover:bg-sky-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none dark:ring-offset-zinc-950"
          onClick={async () => {
            if (await window.fotovio.folders.chooseSourceFolder()) {
              setSettings(await window.fotovio.settings.get());
            }
          }}
        >
          Choose a folder
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-1">
      <p className="font-medium">{settings.sourceFolder}</p>
      <p className="text-sm text-zinc-500">
        {scan ? `${scan.items.length} items` : ''}
      </p>
    </div>
  );
}
