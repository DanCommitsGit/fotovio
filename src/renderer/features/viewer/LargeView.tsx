import type { MediaItem } from '../../../shared/ipc-contract';
import { mediaUrl } from '../../../shared/media-url';
import { animationsEnabled } from '../../lib/motion';
import { useActions, useAppState, useSettings } from '../../state/AppContext';
import { getNavigableItems } from '../../state/selectors';
import { DepartingMedia } from './DepartingMedia';
import { Filmstrip } from './Filmstrip';
import { useNeighbourPhotoPreload } from './useNeighbourPhotoPreload';
import { VideoPlayer } from './VideoPlayer';

export function LargeView({ item }: { item: MediaItem }) {
  const state = useAppState();
  const settings = useSettings();
  const actions = useActions();
  const navigableItems = getNavigableItems(state);
  useNeighbourPhotoPreload(
    navigableItems,
    navigableItems.findIndex((candidate) => candidate.path === item.path),
  );
  const departing = animationsEnabled(settings.animations)
    ? state.items.filter((candidate) => candidate.path in state.leaving)
    : [];

  return (
    <div data-testid="large-view" className="flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {item.kind === 'photo' ? (
          <img
            key={item.path}
            src={mediaUrl('original', item.path)}
            alt={item.name}
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : (
          <VideoPlayer key={item.path} item={item} />
        )}
        {departing.map((departingItem) => (
          <DepartingMedia
            key={departingItem.path}
            item={departingItem}
            action={state.leaving[departingItem.path]}
          />
        ))}
      </div>
      <Filmstrip
        items={navigableItems}
        selectedPath={item.path}
        onSelect={actions.select}
      />
    </div>
  );
}
