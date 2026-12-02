import { protocol } from 'electron';
import { parseMediaUrl } from '../shared/media-url';
import { isHeic } from '../shared/media-types';
import { appState } from './appState';
import { serveFile } from './fileResponse';
import { isInsideFolder } from './pathUtils';
import { getHeicPreviewPath } from './services/heic';
import { getThumbnailPath } from './services/thumbnails';
import { getPlayablePreviewPath } from './services/videoEditor';

const scheme = 'fotovio-media';

/** Must run before the app is ready. */
export function registerMediaScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        stream: true,
      },
    },
  ]);
}

/** True when the path is inside the source folder or a bucket folder. */
export function isServablePath(filePath: string): boolean {
  const buckets = appState.buckets;
  if (!buckets) return false;
  return [buckets.source, buckets.saved, buckets.trash].some((folder) =>
    isInsideFolder(filePath, folder),
  );
}

export function registerMediaProtocol(): void {
  protocol.handle(scheme, async (request) => {
    const parsed = parseMediaUrl(request.url);
    if (!parsed) return new Response(null, { status: 400 });
    const { route, filePath } = parsed;
    if (!isServablePath(filePath)) return new Response(null, { status: 403 });
    try {
      if (route === 'thumb') {
        const thumbnailPath = await getThumbnailPath(
          filePath,
          appState.cacheDir,
          appState.settings.thumbnailSize,
        );
        return await serveFile(thumbnailPath, request);
      }
      if (route === 'preview') {
        const previewPath = await getPlayablePreviewPath(
          filePath,
          appState.cacheDir,
        );
        return await serveFile(previewPath, request);
      }
      if (isHeic(filePath)) {
        const previewPath = await getHeicPreviewPath(
          filePath,
          appState.cacheDir,
        );
        return await serveFile(previewPath, request);
      }
      return await serveFile(filePath, request);
    } catch {
      return new Response(null, { status: 500 });
    }
  });
}
