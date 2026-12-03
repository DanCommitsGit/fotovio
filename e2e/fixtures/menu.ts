import type { ElectronApplication } from '@playwright/test';

/** Menu accelerators are handled by the OS, so tests click the menu item itself. */
export async function clickMenuItem(
  app: ElectronApplication,
  id: string,
): Promise<void> {
  await app.evaluate(({ Menu }, itemId) => {
    const item = Menu.getApplicationMenu()?.getMenuItemById(itemId);
    if (!item) throw new Error(`No menu item ${itemId}`);
    item.click();
  }, id);
}
