import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { useActions, useSettings } from '../../state/AppContext';
import { Checkbox } from './Controls';
import { SettingRow } from './SettingRow';

type CheckStatus = 'idle' | 'checking' | 'upToDate' | 'downloading' | 'failed';

const statusText: Record<Exclude<CheckStatus, 'idle' | 'checking'>, string> = {
  upToDate: 'Up to date',
  downloading: 'Downloading update…',
  failed: "Couldn't check",
};

/** The "Check for updates" setting with a button that checks once, right away. */
export function UpdateRow() {
  const { checkForUpdates } = useSettings();
  const actions = useActions();
  const [checkForUpdatesAtOpen] = useState(checkForUpdates);
  const [canCheck, setCanCheck] = useState(false);
  const [status, setStatus] = useState<CheckStatus>('idle');

  useEffect(() => {
    void window.fotovio.app.canCheckForUpdates().then(setCanCheck);
  }, []);

  async function checkNow() {
    setStatus('checking');
    try {
      setStatus(await window.fotovio.app.checkForUpdates());
    } catch {
      setStatus('failed');
    }
  }

  const note =
    status === 'idle' || status === 'checking'
      ? checkForUpdates !== checkForUpdatesAtOpen
        ? 'Takes effect after restart'
        : null
      : statusText[status];

  return (
    <SettingRow label="Check for updates">
      {note && (
        <span role="status" className="text-xs text-zinc-500">
          {note}
        </span>
      )}
      <Button
        disabled={!canCheck || status === 'checking'}
        onClick={() => void checkNow()}
      >
        {status === 'checking' ? 'Checking…' : 'Check now'}
      </Button>
      <Checkbox
        label="Check for updates"
        checked={checkForUpdates}
        onChange={(checked) =>
          void actions.updateSettings({ checkForUpdates: checked })
        }
      />
    </SettingRow>
  );
}
