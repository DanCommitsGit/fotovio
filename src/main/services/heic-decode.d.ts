declare module 'heic-decode' {
  /** Decodes the main image of a HEIC file into RGBA pixels. */
  export default function decodeHeic(options: {
    buffer: Uint8Array;
  }): Promise<{ width: number; height: number; data: Uint8ClampedArray }>;
}
