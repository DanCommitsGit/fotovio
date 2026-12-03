# Contributing

Read [AGENTS.md](AGENTS.md) for the rules every change follows, [ARCHITECTURE.md](ARCHITECTURE.md) before changing code and [DESIGN.md](DESIGN.md) before changing the UI.

## Set up

You need Node.js 24 (the version CI uses) and npm on Windows.

```powershell
npm ci
node node_modules/electron/install.js
npm start
```

The second command is only needed when `npm ci` leaves Electron's binary missing.

## Checks

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `npm run typecheck` | Type-checks the project with `tsc`                          |
| `npm run lint`      | Runs oxlint and checks formatting with oxfmt                |
| `npm run lint:fix`  | Fixes lint problems and formats the files                   |
| `npm test`          | Runs the unit tests with Vitest                             |
| `npm run test:e2e`  | Packages the app, then runs the Playwright tests against it |

The CI workflow in `.github/workflows/ci.yml` runs typecheck, lint, test and test:e2e on every push and pull request.

## Commits

Commit messages follow Conventional Commits. The details are in the Commits section of [AGENTS.md](AGENTS.md).

## Release

Releases come from a release pull request that `.github/workflows/release.yml` keeps up to date on every push to `main`. The pull request bumps `version` in `package.json` and `package-lock.json` and adds the new section to `CHANGELOG.md`. `feat` and `fix` subjects become changelog entries and a `feat` raises the minor version, so write them for the people using the app. Only `feat`, `fix`, `perf` and `revert` commits appear in the changelog, and only they start a new release.

To release, merge that pull request. The same workflow then:

1. Creates the tag `vX.Y.Z` and a draft GitHub release with the changelog section as its notes.
2. Runs typecheck, lint, test and test:e2e, then builds the Windows installer and uploads `Fotovio-Setup.exe`, the `.nupkg` and `RELEASES` to the draft.
3. Makes the release public.

Installed copies of Fotovio check for updates every hour, so they pick up the new release within about an hour. If a step after the tag fails, the release stays a draft. Fix the cause and re-run the failed workflow run. Assets already on the draft are kept, so delete a partly uploaded asset first.

Pushes made with the workflow's token do not start CI, so the release pull request has no checks of its own. The release job runs them before publishing.

To choose the next version by hand, put a `Release-As: X.Y.Z` line in a commit body.
