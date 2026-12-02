# 0006: GitHub Releases and update-electron-app

## Context

Fotovio needs a way to reach users and to keep installed copies current, without running a server or paying for a signing certificate.

## Decision

A tag that starts with `v` runs a GitHub Actions workflow that checks the code, builds `Fotovio-Setup.exe` with Electron Forge's Squirrel maker and publishes it to GitHub Releases. Installed copies use `update-electron-app`, which checks `update.electronjs.org` every hour for newer releases of the repository. Only Windows builds are made. The installer is not code-signed.

## Consequences

- Publishing a release is pushing a tag. The workflow refuses a tag that differs from the version in `package.json`.
- Users get updates within about an hour of a release, unless they turn off Check for updates.
- Windows SmartScreen warns on first run because the installer is unsigned. Users click More info, then Run anyway.
- Updates depend on `update.electronjs.org` being reachable.
