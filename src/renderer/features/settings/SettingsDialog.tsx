import { useEffect, useState } from 'react';
import type {
  SelectionAfterSort,
  SortOrder,
  Theme,
  ThumbnailSize,
} from '../../../shared/settings';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useActions, useAppState, useSettings } from '../../state/AppContext';
import { SegmentedRow, SelectRow, ToggleRow } from './Controls';
import { FolderRow } from './FolderRow';
import { HotkeyEditor } from './HotkeyEditor';
import { SettingsSection } from './SettingsSection';
import { UpdateRow } from './UpdateRow';

const sortOptions: { value: SortOrder; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'largest', label: 'Largest' },
];

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const thumbnailSizeOptions: { value: ThumbnailSize; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const selectionAfterSortOptions: {
  value: SelectionAfterSort;
  label: string;
}[] = [
  { value: 'next', label: 'Next item' },
  { value: 'sameDirection', label: 'Same direction as last move' },
];

export function SettingsDialog() {
  const { buckets } = useAppState();
  const settings = useSettings();
  const actions = useActions();
  const [version, setVersion] = useState('');

  useEffect(() => {
    void window.fotovio.app.getVersion().then(setVersion);
  }, []);

  const update = actions.updateSettings;

  return (
    <Modal title="Settings" onClose={() => actions.setSettingsOpen(false)}>
      <div className="flex flex-col gap-2 overflow-y-auto px-5 pb-2">
        <SettingsSection title="Folders">
          <FolderRow
            label="Source folder"
            path={settings.sourceFolder}
            onChoose={() => void actions.chooseSourceFolder()}
          />
          <FolderRow
            label="Saved folder"
            path={buckets?.saved ?? null}
            onChoose={() => void actions.chooseBucketFolder('saved')}
            onReset={
              settings.savedFolder
                ? () => void update({ savedFolder: null })
                : undefined
            }
          />
          <FolderRow
            label="Trash folder"
            path={buckets?.trash ?? null}
            onChoose={() => void actions.chooseBucketFolder('trash')}
            onReset={
              settings.trashFolder
                ? () => void update({ trashFolder: null })
                : undefined
            }
          />
        </SettingsSection>
        <SettingsSection title="Library">
          <ToggleRow
            label="Include subfolders"
            checked={settings.includeSubfolders}
            onChange={(includeSubfolders) => void update({ includeSubfolders })}
          />
          <SelectRow
            label="Sort order"
            value={settings.sortOrder}
            options={sortOptions}
            onChange={(sortOrder) => void update({ sortOrder })}
          />
          <SelectRow
            label="After keep or trash, go to"
            value={settings.selectionAfterSort}
            options={selectionAfterSortOptions}
            onChange={(selectionAfterSort) =>
              void update({ selectionAfterSort })
            }
          />
        </SettingsSection>
        <SettingsSection title="Appearance">
          <SegmentedRow
            label="Theme"
            value={settings.theme}
            options={themeOptions}
            onChange={(theme) => void update({ theme })}
          />
          <SegmentedRow
            label="Thumbnail size"
            value={settings.thumbnailSize}
            options={thumbnailSizeOptions}
            onChange={(thumbnailSize) => void update({ thumbnailSize })}
          />
          <ToggleRow
            label="Animations"
            checked={settings.animations}
            onChange={(animations) => void update({ animations })}
          />
        </SettingsSection>
        <SettingsSection title="Videos">
          <ToggleRow
            label="Autoplay videos"
            checked={settings.autoplayVideos}
            onChange={(autoplayVideos) => void update({ autoplayVideos })}
          />
          <ToggleRow
            label="Mute videos"
            checked={settings.muteVideos}
            onChange={(muteVideos) => void update({ muteVideos })}
          />
        </SettingsSection>
        <SettingsSection title="Other">
          <ToggleRow
            label="Confirm before emptying trash"
            checked={settings.confirmEmptyTrash}
            onChange={(confirmEmptyTrash) => void update({ confirmEmptyTrash })}
          />
          <UpdateRow />
        </SettingsSection>
        <HotkeyEditor />
      </div>
      <div className="flex items-center justify-between px-5 py-3">
        <span className="text-xs text-zinc-500">
          {version && `Fotovio ${version}`}
        </span>
        <Button onClick={() => actions.setSettingsOpen(false)}>Close</Button>
      </div>
    </Modal>
  );
}
