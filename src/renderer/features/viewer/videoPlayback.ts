let currentVideo: HTMLVideoElement | null = null;

/** Registers the video shown in the large view. Pass null to clear it. */
export function setCurrentVideo(video: HTMLVideoElement | null): void {
  currentVideo = video;
}

/** True when the event came from the large view's video, which handles Space itself. */
export function isCurrentVideo(target: EventTarget | null): boolean {
  return currentVideo !== null && target === currentVideo;
}

/** Plays the large view's video, or pauses it if it is playing. Does nothing without one. */
export function toggleCurrentVideoPlayback(): void {
  if (!currentVideo) return;
  if (currentVideo.paused) {
    // play() rejects when a pause or a new source interrupts it.
    currentVideo.play().catch(() => undefined);
  } else {
    currentVideo.pause();
  }
}
