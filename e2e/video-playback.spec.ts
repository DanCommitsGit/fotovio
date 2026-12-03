import { _electron as electron, expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import { createVideoWorkspace, videoName } from './fixtures/video';
import type { Workspace } from './fixtures/workspace';

let workspace: Workspace;
let app: ElectronApplication;
let window: Page;

test.beforeEach(async () => {
  workspace = await createVideoWorkspace();
  app = await electron.launch({
    args: ['.'],
    env: { ...process.env, FOTOVIO_USER_DATA_DIR: workspace.userDataDirectory },
  });
  window = await app.firstWindow();
  await window.getByTitle(videoName).dblclick();
  await expect(window.locator('video')).toBeVisible();
  await expect
    .poll(() =>
      window
        .locator('video')
        .evaluate(
          (video: HTMLVideoElement) => !video.paused && video.currentTime > 0,
        ),
    )
    .toBe(true);
  await window.locator('video').evaluate((video: HTMLVideoElement) => {
    const events: string[] = [];
    for (const type of ['play', 'pause']) {
      video.addEventListener(type, () => events.push(type));
    }
    Object.assign(window, { videoEvents: events });
  });
});

test.afterEach(async () => {
  await app.close();
  await workspace.remove();
});

function videoEvents(): Promise<string[]> {
  return window.evaluate(
    () => (globalThis as unknown as { videoEvents: string[] }).videoEvents,
  );
}

test('Space pauses and resumes the video once per press', async () => {
  await window.keyboard.press('Space');
  await expect.poll(videoEvents).toEqual(['pause']);
  await window.keyboard.press('Space');
  await expect.poll(videoEvents).toEqual(['pause', 'play']);
  await window.waitForTimeout(300);
  expect(await videoEvents()).toEqual(['pause', 'play']);
});

test('Space toggles the video once while the video has focus', async () => {
  await window.locator('video').focus();
  await window.keyboard.press('Space');
  await expect.poll(videoEvents).toEqual(['pause']);
  await window.waitForTimeout(300);
  expect(await videoEvents()).toEqual(['pause']);
});
