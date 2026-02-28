/**
 * Utility functions for the YouTube Analyzer application
 */

/**
 * Format a number with K/M/B suffixes
 * @param num - The number to format
 * @returns Formatted number string
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1)}B`;
  } else if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

/**
 * Validate YouTube API key format
 * @param key - The API key to validate
 * @returns true if valid, false otherwise
 */
export const isValidApiKey = (key: string): boolean => {
  return key.trim().length > 0;
};

/**
 * Validate YouTube channel URL format
 * @param url - The URL to validate
 * @returns true if valid, false otherwise
 */
export const validateChannelUrl = (url: string): boolean => {
  const cleanUrl = url.trim().toLowerCase();
  const youtubePatterns = [
    /youtube\.com\/(channel|c|user|@)\/[\w-]+/,
    /youtube\.com\/@[\w.-]+/,
    /^@?[\w.-]{3,}$/ // Just a handle
  ];
  return youtubePatterns.some(pattern => pattern.test(cleanUrl));
};

/**
 * Safe URL encoding for API parameters
 * @param value - The value to encode
 * @returns URL-encoded value
 */
export const safeEncodeParam = (value: string): string => {
  return encodeURIComponent(value);
};

/**
 * Calculate engagement rate
 * @param likes - Number of likes
 * @param views - Number of views
 * @returns Engagement rate as percentage
 */
export const calculateEngagementRate = (likes: number, views: number): number => {
  if (views === 0) return 0;
  return (likes / views) * 100;
};

/**
 * Extract publish date in a friendly format
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return 'Unknown date';
  }
};

/**
 * Calculate days since a date
 * @param dateString - ISO date string
 * @returns Number of days since the date
 */
export const daysSince = (dateString: string): number => {
  try {
    return Math.floor(
      (new Date().getTime() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24)
    );
  } catch {
    return 0;
  }
};

/**
 * Parse ISO 8601 duration (e.g., PT1H23M45S) to seconds
 * @param duration - ISO 8601 duration string
 * @returns Duration in seconds
 */
export const parseIsoDuration = (duration: string): number => {
  const regex = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/;
  const matches = duration.match(regex);
  
  if (!matches) return 0;
  
  const hours = parseInt(matches[1]) || 0;
  const minutes = parseInt(matches[2]) || 0;
  const seconds = parseInt(matches[3]) || 0;
  
  return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Format duration in seconds to readable format (e.g., "1:23")
 * @param seconds - Duration in seconds
 * @returns Formatted duration string
 */
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
};

/**
 * Extract and sanitize text to prevent XSS
 * @param text - The text to sanitize
 * @returns Sanitized text
 */
export const sanitizeText = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

/**
 * Decode HTML entities to plain text
 * @param html - HTML string with entities
 * @returns Decoded plain text
 */
export const decodeHtmlEntities = (html: string): string => {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.textContent || txt.innerText || '';
};

/**
 * Retry a fetch request with exponential backoff
 * @param url - The URL to fetch
 * @param options - Fetch options
 * @param retries - Number of retries
 * @returns The fetch response
 */
export const fetchWithRetry = async (
  url: string,
  options: RequestInit = {},
  retries = 1
): Promise<Response> => {
  let lastError: Error | null = null;
  
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok || response.status < 500) {
        return response;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (i < retries) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
      }
    }
  }
  
  throw lastError || new Error('Fetch failed after retries');
};
