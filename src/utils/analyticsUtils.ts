
import { v4 as uuidv4 } from 'uuid';

// Generate or retrieve a session ID for anonymous users
export const getSessionId = (): string => {
  let sessionId = localStorage.getItem('podwave_session_id');
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem('podwave_session_id', sessionId);
  }
  return sessionId;
};

// Format percentage for display
export const formatPercentage = (value: number): string => {
  return `${Math.round(value)}%`;
};

// Format listening time by segment (for retention charts)
export const formatSegmentTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m`;
};

// Calculate completion percentage
export const calculateCompletionPercentage = (
  currentPosition: number,
  duration: number
): number => {
  if (!duration) return 0;
  return Math.min(100, Math.round((currentPosition / duration) * 100));
};

// Create segment markers for an episode of given duration
export const createRetentionSegments = (
  duration: number,
  segmentSize: number = 60 // 1 minute segments by default
): Array<{ start: number; end: number; label: string }> => {
  const segments = [];
  for (let i = 0; i < duration; i += segmentSize) {
    segments.push({
      start: i,
      end: Math.min(i + segmentSize, duration),
      label: formatSegmentTime(i)
    });
  }
  return segments;
};
