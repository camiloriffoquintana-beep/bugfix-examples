/**
 * Fetch wrapper with in-memory cache.
 *
 * Caches successful responses to avoid redundant network requests.
 */

const cache = new Map();

/**
 * Fetch a URL with caching.
 *
 * @param {string} url - The URL to fetch.
 * @param {object} [options] - Fetch options.
 * @param {number} [options.ttl=60000] - Cache TTL in milliseconds.
 * @returns {Promise<any>} Parsed JSON response.
 */
export async function fetchWithCache(url, options = {}) {
  const { ttl = 60_000 } = options;

  // Return cached value if still fresh
  const cached = cache.get(url);
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }

  // BUG: no deduplication — concurrent calls both trigger fetch()
  const data = await _doFetch(url);
  cache.set(url, { data, timestamp: Date.now() });
  return data;
}

async function _doFetch(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${url}`);
  }
  return res.json();
}

/**
 * Clear the cache (useful for testing).
 */
export function clearCache() {
  cache.clear();
}
