
/**
 * These functions are placeholders since analytics functionality has been disabled.
 * They maintain the same API structure for backward compatibility but don't perform any actual tracking.
 */

export const trackPlaybackStart = (episodeId: string): void => {
  console.log('Analytics disabled: trackPlaybackStart for', episodeId)
  // Function intentionally empty - analytics disabled
}

export const trackPlaybackProgress = (episodeId: string, position: number, duration: number): void => {
  console.log('Analytics disabled: trackPlaybackProgress for', episodeId, position, duration)
  // Function intentionally empty - analytics disabled
}

export const trackPlaybackEnd = (episodeId: string, position: number, duration: number): void => {
  console.log('Analytics disabled: trackPlaybackEnd for', episodeId, position, duration)
  // Function intentionally empty - analytics disabled
}
