# Agent notes

Read `ARCHITECTURE.md` before changing code and `DESIGN.md` before changing UI.

## Rules

- Fotovio never deletes a user's file. Every move goes through `fileMover` and is recorded by `journal`. Do not call `fs.rm` or `fs.unlink` on user files outside `fileMover`, or `shell.trashItem` outside `systemTrash`. `fileMover` may remove the original only after a cross-drive copy has been verified.
- The renderer never touches the file system. New main-process abilities are added to `FotovioApi` in `src/shared/ipc-contract.ts`, the preload bridge and `src/main/ipc.ts` together.
- The media protocol only serves files inside the source folder or a bucket folder, plus thumbnails of files inside a recent folder. That check lives in `src/main/mediaAccess.ts`. Keep it when changing `src/main/protocol.ts`.
- Each file holds one responsibility. Entry points (`src/main/index.ts`, `src/renderer/main.tsx`) only wire things together. Helpers that work on plain values (strings, numbers, paths, times) go in `src/shared/` or `src/renderer/lib/`, not next to their first caller.
- Use descriptive names. No abbreviations such as `idx`, `cfg` or `fmt`, including in callbacks.
- Comments explain the code to the next reader. Do not write comments that justify a change or address a person.
- UI text is the shortest thing that tells the user what is true or what to do.
- Do not add npm dependencies without the repository owner's approval. New install scripts must also be approved in `allowScripts` in `package.json`.
- Do not turn off lint rules, skip tests or loosen types to make a check pass.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

`npm run test:e2e` builds the app first.

## Commits

Conventional Commits. Write each subject so that "This commit will" followed by the text after the type prefix is a true sentence. For `feat` and `fix` commits, describe what the user sees, in the app's own words. The subjects of `feat` and `fix` commits are copied into `CHANGELOG.md` and the release notes.

## Traps

- `sharp`, `heic-decode` and `ffmpeg-static` must stay external in `vite.main.config.mts`. Bundling them breaks their native binaries.
- In the packaged app, `ffmpeg-static` returns a path inside `app.asar`. Replace `app.asar` with `app.asar.unpacked` before spawning it.
- npm 11 blocks install scripts that are not listed in `allowScripts`. Electron's binary is downloaded by such a script.

## Where information goes

- `README.md` says what Fotovio is and how to start using it.
- `CONTRIBUTING.md` says how to change Fotovio and how a release is made.
- `ARCHITECTURE.md` says how the pieces fit together. Update it when a boundary, or a rule that holds everywhere, changes.
- `DESIGN.md` holds the UI direction.
- `docs/decisions/` records why a hard-to-reverse choice was made, one file per choice.
- `docs/` holds user documentation, split into tutorials, how-to guides, reference and explanation.
- Open work goes in GitHub issues.
