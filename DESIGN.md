# Design

## Direction

Fotovio is a fast, keyboard-first sorting tool. The media is the focus and the chrome stays quiet around it.

## Layout

- The app opens on a grid of the source folder's photos and videos.
- Opening an item (Space or double-click) shows it large, with a filmstrip of neighbouring items along the bottom. Esc returns to the grid with the same item selected.
- A top bar holds the folder picker, the Photos / Videos / All filter, the Library, Saved and Trash tabs, the remaining / saved / trash counts, and the settings button.
- Saved and Trash are grids with Restore actions. Trash also has "Move to system trash".

## Theme

- Dark theme by default, with Light and System options in settings.
- Neutrals use Tailwind's `zinc` scale. Keep is `emerald-500`, trash is `rose-500`, selection and focus rings are `sky-500`.
- Every interactive element shows a visible focus ring.

## Icons

- Icons come from `lucide-react`, at 16 px with the default 2 px stroke, in the button's text colour.
- Action buttons show the icon to the left of their label: Keep, Trash, Undo, Edit, Restore and the two "Move to system trash" buttons.
- Settings is the only icon-only button, and it carries an `aria-label`.
- The filter, the tabs and other buttons have no icon.

## Motion

- In the large view, a kept item slides right and a trashed item slides left over 200 ms with an ease-out curve, and the next item appears in place.
- In the grid, a kept or trashed tile fades out over 150 ms.
- Hotkey tooltips fade in over 150 ms and disappear at once.
- No other animation. Motion is turned off when the system asks for reduced motion or the user turns animations off in settings.

## Tooltips

- A button that runs a hotkey action shows the action name and its current key in a tooltip after the mouse rests on it for 500 ms.
- The tooltip is a zinc-900 box with zinc-100 text in both themes, and the key sits in a zinc-700 chip.
- It appears centred below the button, or above it when there is no room below. It does not show for keyboard focus.
- Buttons without a hotkey have no tooltip.

## Keyboard

Every action has a key, and every key can be changed in settings.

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
