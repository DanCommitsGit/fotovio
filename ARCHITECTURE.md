# Architecture

Fotovio is an Electron app built with Electron Forge, Vite, React and Tailwind CSS. It sorts the photos and videos in one folder into three buckets: the source folder, a saved folder and an app trash folder. Fotovio never deletes a file. Files leave the app trash only when the user sends them to the operating system's trash.

## Processes

| Process  | Code            | Can do                                                                                |
| -------- | --------------- | ------------------------------------------------------------------------------------- |
| Main     | `src/main/`     | All file system work, image and video processing, settings, updates                   |
| Preload  | `src/preload/`  | Exposes `window.fotovio`, a typed bridge to the main process                          |
| Renderer | `src/renderer/` | React UI. No Node.js access                                                           |
| Shared   | `src/shared/`   | Types, IPC channel names, media extensions and setting defaults used by every process |

The renderer runs with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` and web security on. It reaches the main process only through `window.fotovio`, whose shape is the `FotovioApi` type in `src/shared/ipc-contract.ts`.

## Main process

`src/main/index.ts` only wires the pieces together. Each service in `src/main/services/` owns one job:

| Service         | Job                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `buckets`       | Works out the saved and trash folders for a source folder                                           |
| `sorter`        | Keeps, trashes and restores files and lists a bucket, each move through `fileMover` and `journal`   |
| `mediaScanner`  | Lists photos and videos in the source folder, skipping the bucket folders                           |
| `fileMover`     | Moves a file without ever deleting it, with a collision-safe name                                   |
| `journal`       | Records every move on disk so moves can be undone and restored after a crash                        |
| `settingsStore` | Reads, validates and writes settings                                                                |
| `recentFolders` | Keeps the list of recently opened source folders and finds the photos their start-screen cards show |
| `systemTrash`   | Sends files from the app trash to the operating system's trash                                      |
| `cacheJobs`     | Cache keys and the limited, de-duplicated jobs that fill the cache folder                           |
| `thumbnails`    | Makes and caches grid thumbnails                                                                    |
| `heic`          | Decodes HEIC and HEIF photos into JPEG previews                                                     |
| `imageEditor`   | Applies rotate, flip, crop and colour adjustments with sharp                                        |
| `videoEditor`   | Trims videos and makes H.264 previews of videos Chromium cannot play, with ffmpeg                   |

`src/main/ipc.ts` registers one `ipcMain.handle` per channel in the contract. `src/main/appState.ts` holds the current settings, bucket folders and journal, and calls back after every settings change. `src/main/menu.ts` builds the File menu from the settings and rebuilds it after each change. A menu item sends a `MenuCommand` to the renderer, which carries it out with its own actions. `src/main/protocol.ts` serves media to the renderer, using `fileResponse.ts` to serve files with range requests. `src/main/pathUtils.ts` compares paths. `src/main/updater.ts` runs automatic updates and the manual check from Settings.

## Buckets

For a source folder `Photos`, the default buckets are the folders `Photos/Fotovio Saved` and `Photos/Fotovio Trash` inside it. Either bucket can be set to another folder in settings, as long as Saved and Trash stay separate and neither is the source folder or a folder that contains it. `appState` refuses any settings change that breaks this. The scanner always skips both bucket folders.

A file moved to a bucket keeps its path relative to the source folder, so `Photos/2024/a.jpg` goes to `Photos/Fotovio Saved/2024/a.jpg`.

## Moving files safely

These rules hold everywhere a file moves:

1. A file is moved with `rename`. If that fails because the destination is on another drive, it is copied, the copy's size is checked against the original, and only then is the original removed.
2. A move never overwrites an existing file. A clash becomes `name (1).ext`, `name (2).ext` and so on.
3. Before a move, the journal appends a `pending` entry. After the move, it appends a `done` entry for the same id. On startup, any `pending` entry without a `done` entry is checked against the disk and closed as `done` or `failed`.
4. Undo and restore move a file back to the `from` path in its journal entry, using rule 2 if that path is taken.

The journal is `journal.jsonl` in the app's user data folder, one JSON object per line.

## Editing

Edits overwrite the original file. Before writing, the original is copied into the app trash and the copy is journalled as an `edit-backup`, so the user can restore it from the trash view. The edited file is written to a temporary file in the same folder and then renamed over the original.

Image edits keep the original's metadata. A HEIC photo cannot be written back as HEIC on Windows, so an edited HEIC photo is saved as a `.jpg` with the same name and the HEIC original goes to the app trash.

Video trimming re-encodes the video with ffmpeg so the cut is frame-accurate. It supports `.mp4`, `.m4v` and `.mov`.

## Media protocol

The renderer loads media from the `fotovio-media://` scheme, never from `file://`. The handler in `src/main/protocol.ts` serves:

| URL                                       | Response                                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| `fotovio-media://original/<encoded path>` | The file itself, with range requests for video seeking. HEIC is served as a JPEG preview |
| `fotovio-media://thumb/<encoded path>`    | A cached thumbnail                                                                       |
| `fotovio-media://preview/<encoded path>`  | A cached H.264 copy of a video Chromium cannot play                                      |

The handler serves any route for files inside the current source folder or a bucket folder, and only `thumb` for files inside a recent folder, so the start screen can show them. Anything else gets a 403. `src/main/mediaAccess.ts` holds this check.

Thumbnails and previews are cached in the user data folder under `media-cache/`, keyed by path, size and modification time.

## Renderer

`src/renderer/main.tsx` mounts `App`. Code is grouped by feature under `src/renderer/features/`: `library` (grid), `viewer` (large view and filmstrip), `buckets` (saved and trash views), `settings`, `editor`, `hotkeys`, `start` (the start screen shown when no folder is open) and `folder` (the screen for an open folder, which places the other features). Components used by more than one feature live in `src/renderer/components/`. `src/renderer/lib/` holds helpers that work on plain values.

App state lives in React context with reducers. There is no external state library.

## Updates and releases

`.github/workflows/release.yml` runs release-please on every push to `main`. It keeps a release pull request open that bumps the version and writes `CHANGELOG.md` from Conventional Commits. Merging it creates the tag and a draft GitHub release, then a Windows job builds the installer, uploads it with Forge's GitHub publisher and makes the release public. Tagging and publishing share one workflow because tags created with the workflow token do not start other workflows. The release stays a draft until every asset is uploaded, because the packaged app checks `update.electronjs.org` through `update-electron-app`, which reads public releases. Only Windows installers are built.

## Native dependencies

`sharp`, `heic-decode` and `ffmpeg-static` are left out of the Vite bundle and shipped in the packaged app's `node_modules`. `ffmpeg.exe` and sharp's native files are unpacked from the app archive so they can run.
