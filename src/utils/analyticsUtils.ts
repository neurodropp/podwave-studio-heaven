
/**
 * This file contains utility functions for analytics that are no longer active.
 * The functions are kept as placeholders to maintain backward compatibility.
 */

/**
 * Returns a unique session ID for tracking anonymous users.
 * This is a placeholder since analytics are disabled.
 */
export const getSessionId = (): string => {
  return 'disabled-analytics-session'
}

/**
 * Calculate completion percentage based on position and duration.
 * This is a placeholder since analytics are disabled.
 */
export const calculateCompletionPercentage = (position: number, duration: number): number => {
  if (!duration || duration <= 0) return 0
  const percentage = (position / duration) * 100
  return Math.min(Math.max(percentage, 0), 100) // Ensure value is between 0-100
}
