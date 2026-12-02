import type { EmptyTrashResult } from '../../shared/ipc-contract';
import { isInsideFolder } from '../pathUtils';
import type { Journal } from './journal';
import { scanMedia } from './mediaScanner';

/**
 * Sends files from the app trash folder to the operating system's trash.
 * `paths` of null means every media file in the folder. Paths outside the
 * folder are reported as failed and never touched.
 */
export async function emptyToSystemTrash(
  journal: Journal,
  trashFolder: string,
  trashItem: (filePath: string) => Promise<void>,
  paths: string[] | null,
): Promise<EmptyTrashResult> {
  const targets =
    paths ?? (await scanMedia(trashFolder, [], true)).map((item) => item.path);
  const result: EmptyTrashResult = { movedCount: 0, failedPaths: [] };
  for (const target of targets) {
    if (!isInsideFolder(target, trashFolder)) {
      result.failedPaths.push(target);
      continue;
    }
    try {
      await journal.record('system-trash', target, target, async () => {
        await trashItem(target);
        return target;
      });
      result.movedCount++;
    } catch {
      result.failedPaths.push(target);
    }
  }
  return result;
}
