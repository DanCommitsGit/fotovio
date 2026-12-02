import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import { Readable } from 'node:stream';
import { net } from 'electron';
import { pathToFileURL } from 'node:url';
import { parseRangeHeader } from '../shared/http-range';
import { extensionOf } from '../shared/media-types';

const videoMimeTypes: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
};

/**
 * Serves a local file. Requests with a Range header get a 206 response with
 * Content-Range, which video elements need for seeking.
 */
export async function serveFile(
  filePath: string,
  request: Request,
): Promise<Response> {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) {
    return net.fetch(pathToFileURL(filePath).toString(), {
      bypassCustomProtocolHandlers: true,
    });
  }
  const { size } = await fs.stat(filePath);
  const range = parseRangeHeader(rangeHeader, size);
  if (!range) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${size}` },
    });
  }
  const stream = createReadStream(filePath, range);
  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status: 206,
    headers: {
      'Content-Type':
        videoMimeTypes[extensionOf(filePath)] ?? 'application/octet-stream',
      'Content-Length': String(range.end - range.start + 1),
      'Content-Range': `bytes ${range.start}-${range.end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}
