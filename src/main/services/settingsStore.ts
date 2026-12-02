import fs from 'node:fs/promises';
import path from 'node:path';
import { validateSettings, type Settings } from '../../shared/settings';

export class SettingsStore {
  private readonly filePath: string;

  constructor(userDataDir: string) {
    this.filePath = path.join(userDataDir, 'settings.json');
  }

  /** Returns the saved settings, or the defaults when the file is missing or unreadable. */
  async load(): Promise<Settings> {
    try {
      return validateSettings(
        JSON.parse(await fs.readFile(this.filePath, 'utf8')),
      );
    } catch {
      return validateSettings(null);
    }
  }

  /** Writes to a temporary file first so a crash never leaves a half-written file. */
  async save(settings: Settings): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.tmp`;
    await fs.writeFile(temporaryPath, JSON.stringify(settings, null, 2));
    await fs.rename(temporaryPath, this.filePath);
  }
}
