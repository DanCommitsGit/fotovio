import { Settings } from 'lucide-react';
import type { HotkeyAction } from '../../shared/hotkeys';
import type { MediaFilter } from '../../shared/settings';
import { baseName } from '../lib/format';
import { getRemainingCount } from '../state/selectors';
import { useActions, useAppState, useSettings } from '../state/AppContext';
import type { Tab } from '../state/types';
import { Button, focusRingClasses } from './Button';
import { releaseFocusAfterMouseClick } from './releaseFocusAfterMouseClick';
import { SegmentedControl } from './SegmentedControl';

const filterOptions: {
  value: MediaFilter;
  label: string;
  hotkeyAction: HotkeyAction;
}[] = [
  { value: 'photos', label: 'Photos', hotkeyAction: 'showPhotos' },
  { value: 'videos', label: 'Videos', hotkeyAction: 'showVideos' },
  { value: 'all', label: 'All', hotkeyAction: 'showAll' },
];

export function TopBar() {
  const state = useAppState();
  const settings = useSettings();
  const actions = useActions();
  const counts: Record<Tab, number> = {
    library: getRemainingCount(state),
    saved: state.counts.saved,
    trash: state.counts.trash,
  };
  const tabs: { tab: Tab; label: string }[] = [
    { tab: 'library', label: 'Library' },
    { tab: 'saved', label: 'Saved' },
    { tab: 'trash', label: 'Trash' },
  ];

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
      <Button
        data-testid="choose-folder-button"
        title={settings.sourceFolder ?? undefined}
        className="max-w-48 truncate"
        onClick={() => void actions.chooseSourceFolder()}
      >
        {baseName(settings.sourceFolder ?? '')}
      </Button>
      <SegmentedControl
        label="Show"
        options={filterOptions}
        value={settings.mediaFilter}
        onChange={(mediaFilter) => void actions.updateSettings({ mediaFilter })}
      />
      <nav className="flex gap-1" aria-label="Views">
        {tabs.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            data-testid={`tab-${tab}`}
            aria-current={state.tab === tab ? 'page' : undefined}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm ${focusRingClasses} ${
              state.tab === tab
                ? 'bg-zinc-200 font-medium dark:bg-zinc-800'
                : 'text-zinc-600 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
            onClick={(event) => {
              releaseFocusAfterMouseClick(event);
              actions.setTab(tab);
            }}
          >
            {label}
            <span
              data-testid={`count-${tab === 'library' ? 'remaining' : tab}`}
              className="text-xs text-zinc-500 tabular-nums"
            >
              {counts[tab]}
            </span>
          </button>
        ))}
      </nav>
      <Button
        data-testid="settings-button"
        aria-label="Settings"
        icon={Settings}
        className="ml-auto"
        onClick={() => actions.setSettingsOpen(true)}
      />
    </header>
  );
}
