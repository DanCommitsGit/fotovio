import { Button } from '../../components/Button';
import { formatBytes } from '../../lib/format';
import { useActions, useAppState } from '../../state/AppContext';
import { getSelectedItem } from '../../state/selectors';

/** Name and size of the selected item, with the actions that apply to it. */
export function ItemBar() {
  const state = useAppState();
  const actions = useActions();
  const item = getSelectedItem(state);

  return (
    <div className="flex min-h-12 items-center gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
      {state.largeViewOpen && (
        <Button onClick={actions.closeLargeView}>Back</Button>
      )}
      <p className="min-w-0 flex-1 truncate text-sm" title={item?.relativePath}>
        {item && (
          <>
            {item.name}
            <span className="ml-3 text-zinc-500">
              {formatBytes(item.sizeBytes)}
            </span>
          </>
        )}
      </p>
      <Button disabled={!state.canUndo} onClick={() => void actions.undo()}>
        Undo
      </Button>
      <Button disabled={!item} onClick={() => actions.setEditing(true)}>
        Edit
      </Button>
      <Button
        variant="trash"
        disabled={!item}
        onClick={() => void actions.sortSelected('trash')}
      >
        Trash
      </Button>
      <Button
        variant="keep"
        disabled={!item}
        onClick={() => void actions.sortSelected('keep')}
      >
        Keep
      </Button>
    </div>
  );
}
