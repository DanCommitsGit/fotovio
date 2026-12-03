import { TopBar } from '../../components/TopBar';
import { BucketGrid } from '../buckets/BucketGrid';
import { TrashConfirmation } from '../buckets/TrashConfirmation';
import { Editor } from '../editor/Editor';
import { ItemBar } from '../library/ItemBar';
import { LibraryGrid } from '../library/LibraryGrid';
import { LargeView } from '../viewer/LargeView';
import { useActions, useAppState } from '../../state/AppContext';
import { getSelectedItem } from '../../state/selectors';

/** The open source folder: the top bar, the current tab and its overlays. */
export function FolderScreen() {
  const state = useAppState();
  const actions = useActions();
  const selectedItem = getSelectedItem(state);

  return (
    <>
      <TopBar />
      {state.tab === 'library' ? (
        <>
          <ItemBar />
          {state.largeViewOpen && selectedItem ? (
            <LargeView item={selectedItem} />
          ) : (
            <LibraryGrid />
          )}
        </>
      ) : (
        <BucketGrid bucket={state.tab} />
      )}
      {state.trashConfirmation && (
        <TrashConfirmation confirmation={state.trashConfirmation} />
      )}
      {state.editing && selectedItem && (
        <Editor
          item={selectedItem}
          onClose={() => actions.setEditing(false)}
          onSaved={(result) => void actions.finishEdit(result)}
        />
      )}
    </>
  );
}
