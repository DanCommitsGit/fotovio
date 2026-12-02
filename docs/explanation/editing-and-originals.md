# Editing and originals

Editing a photo or video replaces the file in the folder it is in, so the file keeps its name and its folder. Before replacing it, Fotovio puts the original in Fotovio Trash, so an edit never destroys anything. See [0004](../decisions/0004-edits-overwrite-with-backup.md).

## What happens when you save

1. Fotovio copies the original into Fotovio Trash and records the copy in the journal as an edit backup.
2. It writes the edited file next to the original under a temporary name.
3. It renames the edited file over the original.

If anything fails before step 3, the temporary file is removed and the original is untouched.

The backup in Fotovio Trash is an ordinary trash item. Restore it as described in [Restore a file from the trash](../how-to/restore-from-trash.md). It returns beside the edited file with a number added to its name.

## Photos

The edit applies rotation, flips, crop and colour adjustments to the photo, and keeps its metadata. JPEG files are saved at quality 92. Other formats are written with the original's file extension.

## HEIC and HEIF photos

Fotovio cannot write HEIC files on Windows. An edited HEIC or HEIF photo is saved as a JPG with the same name, and the HEIC original moves to Fotovio Trash instead of being copied, so only one copy of it exists.

## Videos

Trimming re-encodes the video so the cut falls exactly on the start and end you set. The result is H.264 video and AAC audio, written with the original's file extension. Re-encoding takes time, and a progress bar shows while it runs. Trimming works on MP4, M4V and MOV videos.
