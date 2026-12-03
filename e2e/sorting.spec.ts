import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import path from 'node:path';
import { createWorkspace, fileExists, imageNames } from './fixtures/workspace';
import type { Workspace } from './fixtures/workspace';

let workspace: Workspace;
let app: ElectronApplication;
let window: Page;

test.beforeEach(async () => {
  workspace = await createWorkspace();
  app = await electron.launch({
    args: ['.'],
    env: { ...process.env, FOTOVIO_USER_DATA_DIR: workspace.userDataDirectory },
  });
  window = await app.firstWindow();
  await expect(window.getByTestId('grid-item')).toHaveCount(imageNames.length);
});

test.afterEach(async () => {
  await app.close();
  await workspace.remove();
});

function sourcePath(name: string): string {
  return path.join(workspace.sourceFolder, name);
}

async function selectFirstItem(): Promise<void> {
  const firstItem = window.getByTestId('grid-item').first();
  await expect(firstItem).toHaveAttribute('data-path', sourcePath('a.png'));
  await firstItem.click();
}

test('the grid shows every image in the source folder', async () => {
  const paths = await window
    .getByTestId('grid-item')
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute('data-path')),
    );
  expect(paths.sort()).toEqual(imageNames.map(sourcePath).sort());
  await expect(window.getByTestId('count-remaining')).toContainText(
    String(imageNames.length),
  );
});

test('Enter moves the selected image to the saved folder', async () => {
  await selectFirstItem();
  await window.keyboard.press('Enter');

  await expect(window.getByTestId('count-saved')).toContainText('1');
  expect(await fileExists(path.join(workspace.savedFolder, 'a.png'))).toBe(
    true,
  );
  expect(await fileExists(sourcePath('a.png'))).toBe(false);
});

test('Delete moves the selected image to the trash folder', async () => {
  await selectFirstItem();
  await window.keyboard.press('Delete');

  await expect(window.getByTestId('count-trash')).toContainText('1');
  expect(await fileExists(path.join(workspace.trashFolder, 'a.png'))).toBe(
    true,
  );
  expect(await fileExists(sourcePath('a.png'))).toBe(false);
});

test('Ctrl+Z puts the image back where it was', async () => {
  await selectFirstItem();
  await window.keyboard.press('Enter');
  await expect(window.getByTestId('count-saved')).toContainText('1');

  await window.keyboard.press('Control+z');

  await expect(window.getByTestId('count-saved')).toContainText('0');
  expect(await fileExists(sourcePath('a.png'))).toBe(true);
  expect(await fileExists(path.join(workspace.savedFolder, 'a.png'))).toBe(
    false,
  );
});

test('Space opens the large view and Escape closes it', async () => {
  await selectFirstItem();
  await window.keyboard.press('Space');
  await expect(window.getByTestId('large-view')).toBeVisible();

  await window.keyboard.press('Escape');
  await expect(window.getByTestId('large-view')).toBeHidden();
});

test('Enter after clicking Trash keeps the next image', async () => {
  await selectFirstItem();
  await window.getByRole('button', { name: 'Trash', exact: true }).click();
  await expect(window.getByTestId('count-trash')).toContainText('1');

  await window.keyboard.press('Enter');

  await expect(window.getByTestId('count-saved')).toContainText('1');
  expect(await fileExists(path.join(workspace.savedFolder, 'b.png'))).toBe(
    true,
  );
  expect(await fileExists(path.join(workspace.trashFolder, 'b.png'))).toBe(
    false,
  );
});

test('Space in the large view does not select the last clicked filmstrip item', async () => {
  await selectFirstItem();
  await window.keyboard.press('Space');
  await window
    .getByLabel('Neighbouring items')
    .getByRole('button')
    .nth(1)
    .click();
  await window.keyboard.press('ArrowRight');
  const largeImage = window.getByTestId('large-view').locator('img').first();
  await expect(largeImage).toHaveAttribute('alt', 'c.png');

  await window.keyboard.press('Space');

  await window.waitForTimeout(200);
  await expect(largeImage).toHaveAttribute('alt', 'c.png');
});

test('a filter button pressed with the keyboard keeps focus', async () => {
  const photosButton = window
    .getByRole('group', { name: 'Show' })
    .getByRole('button', { name: 'Photos' });
  await photosButton.focus();
  await window.keyboard.press('Enter');
  await expect(photosButton).toBeFocused();
});

test('the Undo button is disabled until something is kept and puts it back', async () => {
  const undoButton = window.getByRole('button', { name: 'Undo', exact: true });
  await expect(undoButton).toBeDisabled();

  await selectFirstItem();
  await window.keyboard.press('Enter');
  await expect(window.getByTestId('count-saved')).toContainText('1');
  await expect(undoButton).toBeEnabled();

  await undoButton.click();

  await expect(window.getByTestId('count-saved')).toContainText('0');
  expect(await fileExists(sourcePath('a.png'))).toBe(true);
  await expect(undoButton).toBeDisabled();
});

test('hovering Trash shows its key after a delay and hides it on leaving', async () => {
  await selectFirstItem();
  const trashButton = window.getByRole('button', {
    name: 'Trash',
    exact: true,
  });
  const tooltip = window.getByRole('tooltip');
  // A window that is still being shown can drop the pointer, so hover again until the tooltip appears.
  await expect(async () => {
    await window.mouse.move(5, 400);
    await trashButton.hover();
    await expect(tooltip).toBeHidden();
    await expect(tooltip).toContainText('Delete', { timeout: 1500 });
  }).toPass();
  await expect(tooltip).toContainText('Trash');

  const buttonBox = await trashButton.boundingBox();
  const tooltipBox = await tooltip.boundingBox();
  expect(tooltipBox!.y).toBeGreaterThan(buttonBox!.y + buttonBox!.height);

  await window.mouse.move(5, 400);
  await expect(tooltip).toBeHidden();
});
