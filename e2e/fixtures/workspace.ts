import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createSolidPng } from './png';

export const imageNames = ['a.png', 'b.png', 'c.png'];

export interface Workspace {
  rootDirectory: string;
  sourceFolder: string;
  savedFolder: string;
  trashFolder: string;
  userDataDirectory: string;
  remove(): Promise<void>;
}

/** A temporary source folder with a few images and a user data folder pointing at it. */
export async function createWorkspace(): Promise<Workspace> {
  const rootDirectory = await fs.mkdtemp(
    path.join(os.tmpdir(), 'fotovio-e2e-'),
  );
  const sourceFolder = path.join(rootDirectory, 'Photos');
  const userDataDirectory = path.join(rootDirectory, 'userData');
  await fs.mkdir(sourceFolder);
  await fs.mkdir(userDataDirectory);
  for (const [index, name] of imageNames.entries()) {
    await fs.writeFile(
      path.join(sourceFolder, name),
      createSolidPng(index * 80, 120, 255 - index * 80),
    );
  }
  await fs.writeFile(
    path.join(userDataDirectory, 'settings.json'),
    JSON.stringify({ sourceFolder }),
  );
  return {
    rootDirectory,
    sourceFolder,
    savedFolder: path.join(rootDirectory, 'Fotovio Saved'),
    trashFolder: path.join(rootDirectory, 'Fotovio Trash'),
    userDataDirectory,
    remove: () => fs.rm(rootDirectory, { recursive: true, force: true }),
  };
}

export async function fileExists(filePath: string): Promise<boolean> {
  return fs.access(filePath).then(
    () => true,
    () => false,
  );
}
