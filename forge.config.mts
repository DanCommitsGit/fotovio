import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { PublisherGitHub } from '@electron-forge/publisher-github';
import { AutoUnpackNativesPlugin } from '@electron-forge/plugin-auto-unpack-natives';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

/** Packages the Vite bundle leaves external; they ship in the app's node_modules. */
const externalModules = ['sharp', 'heic-decode', 'ffmpeg-static'];

const projectRequire = createRequire(import.meta.url);

/** Directory of an installed package, found by walking up node_modules from `fromDirectory`. */
function findPackageDirectory(
  packageName: string,
  fromDirectory: string,
): string | null {
  let directory = fromDirectory;
  for (;;) {
    const candidate = path.join(directory, 'node_modules', packageName);
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}

/**
 * Directories of the given packages and everything they need at runtime.
 * Optional dependencies that are not installed (other platforms) are skipped.
 */
function collectRuntimePackageDirectories(
  packageNames: string[],
  projectRoot: string,
): Set<string> {
  const collected = new Set<string>();
  const queue = packageNames.map((packageName) =>
    findPackageDirectory(packageName, projectRoot),
  );
  for (const packageDirectory of queue) {
    if (!packageDirectory || collected.has(packageDirectory)) continue;
    collected.add(packageDirectory);
    const manifest = JSON.parse(
      fs.readFileSync(path.join(packageDirectory, 'package.json'), 'utf8'),
    ) as {
      dependencies?: Record<string, string>;
      optionalDependencies?: Record<string, string>;
    };
    const dependencyNames = Object.keys({
      ...manifest.dependencies,
      ...manifest.optionalDependencies,
    });
    for (const dependencyName of dependencyNames) {
      queue.push(findPackageDirectory(dependencyName, packageDirectory));
    }
  }
  return collected;
}

const config: ForgeConfig = {
  packagerConfig: {
    name: 'Fotovio',
    executableName: 'Fotovio',
    appBundleId: 'io.github.dancommitsgit.fotovio',
    // No extension: the packager adds the one each platform needs.
    icon: 'assets/icon',
    asar: {
      unpack: '**/node_modules/{sharp,@img,ffmpeg-static}/**',
    },
  },
  rebuildConfig: {},
  hooks: {
    // The Vite plugin packages only .vite, so external modules are copied in here.
    packageAfterCopy: async (_forgeConfig, buildPath) => {
      const projectRoot = path.dirname(
        projectRequire.resolve('./package.json'),
      );
      const packageDirectories = collectRuntimePackageDirectories(
        externalModules,
        projectRoot,
      );
      for (const packageDirectory of packageDirectories) {
        const relativePath = path.relative(projectRoot, packageDirectory);
        fs.cpSync(packageDirectory, path.join(buildPath, relativePath), {
          recursive: true,
        });
      }
    },
  },
  makers: [
    new MakerSquirrel({
      name: 'fotovio',
      setupExe: 'Fotovio-Setup.exe',
      setupIcon: 'assets/icon.ico',
    }),
    new MakerZIP({}, ['darwin']),
  ],
  publishers: [
    new PublisherGitHub({
      repository: { owner: 'DanCommitsGit', name: 'fotovio' },
      prerelease: false,
      draft: false,
    }),
  ],
  plugins: [
    new AutoUnpackNativesPlugin({}),
    new VitePlugin({
      build: [
        {
          entry: 'src/main/index.ts',
          config: 'vite.main.config.mts',
          target: 'main',
        },
        {
          entry: 'src/preload/index.ts',
          config: 'vite.preload.config.mts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.mts',
        },
      ],
    }),
    // Fuses are applied at package time, before code signing.
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
