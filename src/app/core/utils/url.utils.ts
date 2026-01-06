import { environment } from '../../../environments/environment.development';

/**
 * Utility functions for URL manipulation and normalization
 */
export class UrlUtils {
  /**
   * Normalizes a URL by removing double slashes (except after protocol)
   * @param url The URL to normalize
   * @returns Normalized URL
   */
  static normalizeUrl(url: string): string {
    if (!url) return '';

    // Remove double slashes except after protocol (http:// or https://)
    return url.replace(/([^:]\/)\/+/g, '$1');
  }

  /**
   * Converts a relative path to a full URL using the API base URL
   * @param path The relative path (e.g., '/storage/images/...' or 'storage/images/...')
   * @returns Full URL
   */
  static toFullUrl(path: string): string {
    if (!path) return '';

    // If it's already a full URL, normalize and return
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return this.normalizeUrl(path);
    }

    // Remove leading slash from path if present
    const cleanPath = path.startsWith('/') ? path : '/' + path;

    // Remove trailing slash from API_URL if present
    const baseUrl = environment.API_URL.endsWith('/')
      ? environment.API_URL.slice(0, -1)
      : environment.API_URL;

    // Combine and normalize
    return this.normalizeUrl(baseUrl + cleanPath);
  }

  /**
   * Gets a safe image URL, handling both relative and absolute URLs
   * @param imageUrl The image URL (can be relative or absolute)
   * @param fallbackUrl Optional fallback URL if imageUrl is empty
   * @returns Safe image URL
   */
  static getSafeImageUrl(imageUrl: string | null | undefined, fallbackUrl?: string): string {
    if (!imageUrl) {
      return fallbackUrl || '';
    }
    return this.toFullUrl(imageUrl);
  }
}

