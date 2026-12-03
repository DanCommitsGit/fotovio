# 0007: Bucket folders inside the source folder

## Context

Fotovio Saved and Fotovio Trash were created beside the source folder, which put them outside the folder the user chose. That was unexpected. Keeping everything inside the chosen folder keeps the sorting self-contained.

## Decision

By default, Fotovio Saved and Fotovio Trash are created inside the source folder. The user can choose any folder for either one in Settings. A sorted file keeps its path relative to the source folder. The scanner always skips both folders.

## Consequences

- The buckets are on the same drive as the source, so a move is a rename.
- The scanner must always skip both folders.
- A sorted file keeps its relative path.
- Sorted and unsorted files share one top-level folder, kept apart by the two bucket folders.
