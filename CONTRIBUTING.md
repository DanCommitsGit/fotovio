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

1. Set `version` in `package.json` to the new version and commit it.
2. Create the tag `vX.Y.Z`, where `X.Y.Z` is exactly that version.
3. Push the commit and the tag.

Pushing a `v*` tag starts `.github/workflows/release.yml`. It fails if the tag does not match the version in `package.json`. Otherwise it runs the same checks as CI, then builds `Fotovio-Setup.exe` and publishes it to GitHub Releases. Installed copies of Fotovio check for updates every hour, so they pick up the new release within about an hour.
