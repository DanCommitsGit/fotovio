import { GridMessage } from '../../components/GridMessage';
import { TileGrid } from '../../components/TileGrid';
import { useActions, useAppState } from '../../state/AppContext';
import {
  getLibraryEmptyMessage,
  getSelectedPath,
  getVisibleItems,
} from '../../state/selectors';
import { LibraryTile } from './LibraryTile';

export function LibraryGrid() {
  const state = useAppState();
  const actions = useActions();
  const items = getVisibleItems(state);
  const selectedPath = getSelectedPath(state);
  const emptyMessage = getLibraryEmptyMessage(state);

  if (emptyMessage) return <GridMessage>{emptyMessage}</GridMessage>;

  return (
    <TileGrid testId="library-grid">
      {items.map((item) => (
        <LibraryTile
          key={item.path}
          item={item}
          selected={item.path === selectedPath}
          leaving={state.leaving[item.path]}
          onSelect={actions.select}
          onOpen={actions.openLargeView}
        />
      ))}
    </TileGrid>
  );
}
