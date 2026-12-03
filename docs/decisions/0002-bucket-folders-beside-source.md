# 0002: Bucket folders beside the source folder

Superseded by [0007](0007-bucket-folders-inside-source.md).

## Context

Sorted files need somewhere to go. Moving them into subfolders of the source folder would mix sorted and unsorted files, and would mix sorted and unsorted files in one folder. A fixed folder in the user's profile would put the files far from where they came from, on another drive.

## Decision

By default, Fotovio Saved and Fotovio Trash are created as siblings of the source folder. When the source folder is a drive root, they are created inside it. The user can choose any folder for either one in Settings. A sorted file keeps its path relative to the source folder. The scanner always skips both folders.

## Consequences

- By default the buckets share the source's drive, so a move is a rename: instant, with no extra space.
- Sorted files stay near their origin and are easy to find in File Explorer.
- Moving a file between drives needs a copy, which is slower. See [How files move](../explanation/how-files-move.md).
- Keeping relative paths means files from different subfolders with the same name don't clash in the bucket.
