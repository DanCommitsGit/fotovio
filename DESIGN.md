# Design

## Direction

Fotovio is a fast, keyboard-first sorting tool. The media is the focus and the chrome stays quiet around it.

## Layout

- The app opens on a grid of the source folder's photos and videos. With no folder open, it shows a start screen headed "Open a folder", with a card for each recent folder and an "Open folder…" card. A recent folder's card shows its first four photos in a 2 × 2 grid, its name and its path. A folder that no longer exists is greyed out, reads "Not found" and has a Remove button.
- A grid with nothing to show says why in one centred line: "Loading…" while the folder is first read, "All sorted" when every item is in Saved or Trash, "No photos", "No videos" or "No photos or videos", "Nothing saved" and "Trash is empty".
- Opening an item (Space or double-click) shows it large, with a filmstrip of neighbouring items along the bottom. Esc returns to the grid with the same item selected.
- A File menu, always visible, holds Open folder…, Open recent, Close folder, Settings… and Exit. Open recent lists up to five folders and ends with Clear recent. Close folder returns to the start screen.
- A top bar holds the folder name, with its full path on hover, the Photos / Videos / All filter, the Library, Saved and Trash tabs and the remaining / saved / trash counts.
- Saved and Trash are grids with Restore actions. Trash also has "Move to system trash".

## Theme

- Dark theme by default, with Light and System options in settings.
- Neutrals use Tailwind's `zinc` scale. Keep is `emerald-500`, trash is `rose-500`, selection and focus rings are `sky-500`.
- Every interactive element shows a visible focus ring.

## Icons

- Icons come from `lucide-react`, at 16 px with the default 2 px stroke, in the button's text colour.
- Action buttons show the icon to the left of their label: Keep, Trash, Undo, Edit, Restore and the two "Move to system trash" buttons.
- The filter, the tabs and other buttons have no icon.

## Motion

- In the large view, a kept item slides right and a trashed item slides left over 200 ms with an ease-out curve, and the next item appears in place.
- In the grid, a kept or trashed tile fades out over 150 ms.
- Hotkey tooltips fade in over 150 ms and disappear at once.
- No other animation. Motion is turned off when the system asks for reduced motion or the user turns animations off in settings.

## Settings

- Settings are grouped under the headings Folders, Library, Appearance, Videos, Other and Keys.
- On/off settings are checkboxes. Choices of up to three options are segmented controls, and longer ones are dropdowns.
- A folder's full path sits on its own line under its name.
- A changed key has a Reset button beside it. A key conflict shows under the key being changed.
- "Check for updates" has a Check now button. While it checks, the button reads "Checking…". Afterwards a line beside it reads "Up to date", "Downloading update…" or "Couldn't check". Changing the checkbox shows "Takes effect after restart". The button is greyed out in development builds and outside Windows.

## Tooltips

- A button that runs a hotkey action shows the action name and its current key in a tooltip after the mouse rests on it for 500 ms.
- The tooltip is a zinc-900 box with zinc-100 text in both themes, and the key sits in a zinc-700 chip.
- It appears centred below the button, or above it when there is no room below. It does not show for keyboard focus.
- Buttons without a hotkey have no tooltip.

## Keyboard

Every action has a key. The keys below can be changed in settings. The File menu's Ctrl+O (Open folder…), Ctrl+W (Close folder) and Ctrl+, (Settings…) are fixed.

| Action                                           | Default key |
| ------------------------------------------------ | ----------- |
| Previous / next item                             | ← / →       |
| Row up / down in the grid                        | ↑ / ↓       |
| Keep                                             | Enter       |
| Move to app trash                                | Delete      |
| Undo                                             | Ctrl+Z      |
| Open large view, or play and pause a video in it | Space       |
| Back to grid                                     | Esc         |
| Edit                                             | E           |
| Fullscreen                                       | F           |
| Show photos / videos / all                       | 1 / 2 / 3   |

## Avoid

- Confirmation dialogs for keep and trash. Undo covers mistakes.
- Decorative effects such as glows, gradients and shadows on media.
- Text that explains how the app works where a label would do.
