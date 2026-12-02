# 0005: GPL license because of the bundled ffmpeg

## Context

Fotovio trims videos and makes playable copies of videos that Chromium cannot play. It does this with ffmpeg, supplied by the `ffmpeg-static` package, which ships a Windows build of ffmpeg released under GPL version 3. The package is itself licensed GPL-3.0-or-later. That build is shipped inside the installer.

## Decision

Fotovio is licensed under the GNU General Public License, version 3 or later.

## Consequences

- Anyone may use, change and redistribute Fotovio under the terms in `LICENSE`.
- Distributed copies, including modified ones, must offer their source under the same license.
- Replacing the bundled ffmpeg with a build that has a more permissive license would open the license question again.
