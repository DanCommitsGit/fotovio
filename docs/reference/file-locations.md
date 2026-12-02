# File locations

## Fotovio Saved and Fotovio Trash

For a source folder named `Photos`, the default folders are created beside it:

| Source folder        | Saved folder                | Trash folder                |
| -------------------- | --------------------------- | --------------------------- |
| `D:\Pictures\Photos` | `D:\Pictures\Fotovio Saved` | `D:\Pictures\Fotovio Trash` |
| `D:\`                | `D:\Fotovio Saved`          | `D:\Fotovio Trash`          |

A drive root has no folder beside it, so the two folders are created inside it. Fotovio creates each folder when the first file is moved into it.

A sorted file keeps its path relative to the source folder, so `D:\Pictures\Photos\2024\a.jpg` becomes `D:\Pictures\Fotovio Saved\2024\a.jpg`. Both folders are skipped when the source folder is scanned. To use other folders, see [Change folders](../how-to/change-folders.md).

## Fotovio's own files

Fotovio keeps its data in `%APPDATA%\Fotovio`.

| Path            | Holds                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `settings.json` | Your [settings](settings.md), as JSON.                                                                       |
| `journal.jsonl` | A record of every move, one JSON object per line. See [How files move](../explanation/how-files-move.md).    |
| `media-cache\`  | Thumbnails in `thumbs`, JPEG previews of HEIC photos in `heic`, and playable copies of videos in `previews`. |

Deleting `media-cache` is safe. Fotovio makes the files again when it needs them. Deleting `settings.json` resets every setting. Deleting `journal.jsonl` removes the record of where files came from, so Restore then sends files without a record to the top level of the source folder.
