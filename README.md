# Fotovio

> [!WARNING]
> All of Fotovio's code was written by AI and has not been reviewed by me. Back up your photos before using it.

Fotovio is a Windows app for going through a folder of photos and videos and deciding which ones to keep. Each item is moved to a Fotovio Saved folder or a Fotovio Trash folder with one key press, so a folder of thousands of files can be sorted in one sitting. Fotovio never deletes a file.

## The three folders

Fotovio works with three folders.

- The source folder is the folder you choose. Items you have not sorted yet stay there.
- Fotovio Saved holds the items you keep.
- Fotovio Trash holds the items you trash.

By default, Fotovio Saved and Fotovio Trash are created next to the source folder. If the source folder is a drive root, they are created inside it. A sorted item keeps its subfolder path, so `Photos\2024\a.jpg` becomes `Fotovio Saved\2024\a.jpg`.

Nothing is deleted when you trash an item. Items leave Fotovio Trash only when you choose Move to system trash on the Trash tab, which sends them to the Windows Recycle Bin.

## Supported formats

- Photos: JPG, JPEG, PNG, WebP, GIF, BMP, AVIF, HEIC, HEIF, TIF and TIFF.
- Videos: MP4, M4V, MOV, WebM, MKV and AVI.

## Install

1. Download `Fotovio-Setup.exe` from the [latest release](https://github.com/DanCommitsGit/fotovio/releases/latest).
2. Run it. The installer is not code-signed, so Windows SmartScreen shows "Windows protected your PC". Click More info, then Run anyway.

An installed copy checks for updates every hour and downloads new versions on its own.

## Use

1. Click Choose a folder and pick the folder to sort.
2. Select an item and press Enter to keep it or Delete to trash it. Press Space to open it large, and Esc to go back to the grid.
3. Press Ctrl+Z to undo the last keep or trash.
4. Use the Saved and Trash tabs to review what you sorted and to restore items.

For a step-by-step walkthrough, see [Sort a folder for the first time](docs/tutorials/first-sort.md). All keys are listed in [Keyboard shortcuts](docs/reference/keyboard-shortcuts.md), and the rest of the documentation is indexed in [docs/README.md](docs/README.md).

## Build from source

You need Node.js 24 (the version CI uses) and npm.

```powershell
npm ci
npm start
```

If `npm start` reports that Electron failed to install, download its binary and run `npm start` again:

```powershell
node node_modules/electron/install.js
```

## License

Fotovio is licensed under the GNU General Public License, version 3 or later. See [LICENSE](LICENSE).
