# 0003: Journal as a JSON Lines file

## Context

Fotovio has to know where each file came from, so that Restore works, and what was in progress when it last stopped, so that a crash during a move leaves nothing unaccounted for. A database would add a dependency and a native module for a log that is only ever appended to.

## Decision

Every move is recorded in `journal.jsonl` in the app's data folder, one JSON object per line. A move appends a `pending` line before it starts and a `done` or `failed` line after. The last line for a move's id is its current state. At startup, any move still `pending` is checked against the disk and closed.

## Consequences

- Appending a line is cheap, and a line cut short by a crash is ignored when the file is read.
- The file only grows. Reading it scans every line.
- The file is readable and editable by hand.
- Undo history is kept in memory, so Undo only reaches moves made since Fotovio was opened.
