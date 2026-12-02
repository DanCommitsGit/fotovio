# How files move

Every keep, trash, restore and undo is a file move, and every move follows the same rules. Fotovio has no step that deletes a file. See [0001](../decisions/0001-never-delete-files.md).

## Moving a file

On the same drive, Fotovio renames the file into place, which is instant and keeps its contents untouched.

Across drives, a rename is not possible. This happens when a saved or trash folder is on a different drive from the source folder. Fotovio copies the file, checks that the copy has the same size as the original, and only then removes the original. If the sizes differ, it removes the copy and reports an error, and the original stays where it was. The original is removed only after that check passes.

## Names never clash

A move never overwrites a file. When the destination name is taken, Fotovio uses `name (1).ext`, then `name (2).ext`, and so on. This applies to every move, including restore and undo.

## The journal

Fotovio records each move in `journal.jsonl` in its data folder, one JSON object per line. Before the move it appends a `pending` line. After the move it appends a `done` line for the same move, or a `failed` line if the move did not happen. The last line for a move is its current state.

The journal is how Fotovio knows where a file came from. Restore moves a file back to the path in its record. The Saved and Trash tabs show that path when you point at a tile. See [0003](../decisions/0003-journal-as-jsonl.md).

## Undo

Undo moves back the last item you kept or trashed, and each further press moves back the one before it. Undo only reaches moves made since Fotovio was opened. To reverse an older move, use Restore on the Saved or Trash tab.

## After a crash

If Fotovio stops in the middle of a move, the journal is left with a `pending` line and no `done` line. At the next start, Fotovio checks the disk for each such move. If the file is at its destination and gone from its origin, the move is closed as `done`. Otherwise it is closed as `failed`. A line cut short by the crash is ignored.
