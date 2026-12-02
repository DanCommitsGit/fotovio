import type { EditResult, ImageEdits } from '../../shared/ipc-contract';

/**
 * Writes the edited photo over the original after `backup` has copied the
 * original into the app trash. `backup` returns the backup's path.
 */
export async function applyImageEdits(
  mediaPath: string,
  edits: ImageEdits,
  backup: (filePath: string) => Promise<string>,
): Promise<EditResult> {
  void mediaPath;
  void edits;
  void backup;
  throw new Error('Not implemented');
}
