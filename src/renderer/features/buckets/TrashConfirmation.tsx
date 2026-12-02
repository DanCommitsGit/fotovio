import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useActions } from '../../state/AppContext';
import type { TrashConfirmation as TrashConfirmationState } from '../../state/types';

export function TrashConfirmation({
  confirmation,
}: {
  confirmation: TrashConfirmationState;
}) {
  const actions = useActions();
  const noun = confirmation.count === 1 ? 'item' : 'items';

  return (
    <Modal
      title="Move to system trash"
      onClose={actions.cancelTrashConfirmation}
    >
      <p className="px-5 py-2 text-sm">
        {confirmation.count} {noun} will go to the system trash.
      </p>
      <div className="flex justify-end gap-2 px-5 py-4">
        <Button onClick={actions.cancelTrashConfirmation}>Cancel</Button>
        <Button
          variant="trash"
          onClick={() => void actions.moveToSystemTrash(confirmation.paths)}
        >
          Move
        </Button>
      </div>
    </Modal>
  );
}
