export type MediaRoute = 'original' | 'thumb' | 'preview';

const mediaRoutes: readonly string[] = ['original', 'thumb', 'preview'];

export function mediaUrl(route: MediaRoute, filePath: string): string {
  return `fotovio-media://${route}/${encodeURIComponent(filePath)}`;
}

/** Inverse of `mediaUrl`. Returns null for anything that is not a Fotovio media URL. */
export function parseMediaUrl(
  url: string,
): { route: MediaRoute; filePath: string } | null {
  const match = /^fotovio-media:\/\/([^/]+)\/([^?#]+)/.exec(url);
  if (!match || !mediaRoutes.includes(match[1])) return null;
  try {
    return {
      route: match[1] as MediaRoute,
      filePath: decodeURIComponent(match[2]),
    };
  } catch {
    return null;
  }
}
