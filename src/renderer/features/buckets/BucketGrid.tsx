import { Trash } from 'lucide-react';
import type { BucketName } from '../../../shared/ipc-contract';
import { Button } from '../../components/Button';
import { GridMessage } from '../../components/GridMessage';
import { TileGrid } from '../../components/TileGrid';
import { useActions, useAppState } from '../../state/AppContext';
import { getBucketList, getBucketSelectedPath } from '../../state/selectors';
import { BucketTile } from './BucketTile';

const emptyMessage: Record<BucketName, string> = {
  saved: 'Nothing saved',
  trash: 'Trash is empty',
};

export function BucketGrid({ bucket }: { bucket: BucketName }) {
  const state = useAppState();
  const actions = useActions();
  const entries = getBucketList(state, bucket);
  const selectedPath = getBucketSelectedPath(state, bucket);

  return (
    <>
      {bucket === 'trash' && (
        <div className="flex gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
          <Button
            disabled={entries.length === 0}
            icon={Trash}
            onClick={() => void actions.requestSystemTrash(null)}
          >
            Move to system trash
          </Button>
          <Button
            icon={Trash}
            disabled={!selectedPath}
            onClick={() =>
              selectedPath && void actions.requestSystemTrash([selectedPath])
            }
          >
            Move selected to system trash
          </Button>
        </div>
      )}
      {entries.length === 0 ? (
        <GridMessage>
          {state.scanning ? 'Loading…' : emptyMessage[bucket]}
        </GridMessage>
      ) : (
        <TileGrid testId={`${bucket}-grid`}>
          {entries.map((entry) => (
            <BucketTile
              key={entry.path}
              entry={entry}
              selected={entry.path === selectedPath}
              onSelect={actions.selectBucketEntry}
              onRestore={(path) => void actions.restore(bucket, path)}
              onShowInFolder={(path) => void actions.revealInFolder(path)}
            />
          ))}
        </TileGrid>
      )}
    </>
  );
}
