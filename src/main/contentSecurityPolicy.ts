import { session } from 'electron';

/** The dev server needs inline scripts for React refresh and a websocket for hot reload. */
function buildPolicy(devServerUrl: string | undefined): string {
  const devOrigin = devServerUrl ? new URL(devServerUrl) : null;
  const scriptSources = devOrigin ? "'self' 'unsafe-inline'" : "'self'";
  const connectSources = devOrigin
    ? `'self' fotovio-media: ws://${devOrigin.host}`
    : "'self' fotovio-media:";
  return [
    "default-src 'self'",
    "img-src 'self' fotovio-media: data: blob:",
    "media-src 'self' fotovio-media: blob:",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${scriptSources}`,
    `connect-src ${connectSources}`,
  ].join('; ');
}

export function applyContentSecurityPolicy(
  devServerUrl: string | undefined,
): void {
  const policy = buildPolicy(devServerUrl);
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [policy],
      },
    });
  });
}
