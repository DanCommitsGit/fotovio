# 0004: Edits overwrite the file and keep a backup

## Context

Editing needs to produce a file the user can sort. Writing the result as a new file would leave two versions of every edited item in the source folder. Overwriting the original would destroy it, which breaks [0001](0001-never-delete-files.md).

## Decision

An edit replaces the file in place, after the original has been copied into Fotovio Trash and recorded in the journal as an edit backup. The edited file is written under a temporary name and then renamed over the original. A HEIC photo cannot be written back as HEIC on Windows, so it is saved as a JPG with the same name and the HEIC original is moved into Fotovio Trash.

## Consequences

- The source folder holds one version of each item, and it is the one the user edited.
- The original can always be restored from Fotovio Trash.
- Each edit uses extra disk space for the backup until the trash is emptied.
- A video trim re-encodes the video, which is slower than a lossless cut but is accurate to the frame.
