import { focusRingClasses } from './Button';

export function Toast({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-md bg-rose-600 px-4 py-3 text-sm text-white"
    >
      <p className="min-w-0 flex-1 break-words">{message}</p>
      <button
        type="button"
        aria-label="Dismiss"
        className={`rounded px-1 leading-none hover:bg-rose-500 ${focusRingClasses}`}
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
