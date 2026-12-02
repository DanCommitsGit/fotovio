# 0001: Never delete files

## Context

Sorting photos and videos is fast, and a wrong key press or a wrong judgement is easy to make. Photos are often the only copy of a moment. A sorting tool that deletes files turns every slip into a loss.

## Decision

Fotovio never deletes a user's file. Keep and trash both move the file into a folder. Files leave Fotovio Trash only when the user chooses Move to system trash, which hands them to the Windows Recycle Bin. All moves go through `fileMover` and are recorded by the journal. After a cross-drive copy has been verified, `fileMover` may remove the original, because the copy now holds the file.

## Consequences

- A mistake is fixed with Undo or Restore, so Fotovio needs no confirmation dialogs for keep and trash.
- Trashed files keep using disk space until the user moves them to the system trash.
- Code outside `fileMover` must not call `fs.rm`, `fs.unlink` or `shell.trashItem` on user files. AGENTS.md states this rule.
