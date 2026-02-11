/**
 * Fetch wrapper with in-memory cache.
 *
 * Caches successful responses to avoid redundant network requests.
 * Handles concurrent requests for the same URL by deduplicating
 * in-flight fetches.
 */

const cache = new Map();
const inFlight = new Map();

/**
 * Fetch a URL with caching. Concurrent calls for the same URL
 * share a single network request.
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

  // Deduplicate concurrent requests for the same URL
  if (inFlight.has(url)) {
    return inFlight.get(url);
  }

  const promise = _doFetch(url);
  inFlight.set(url, promise);

  try {
    const data = await promise;
    cache.set(url, { data, timestamp: Date.now() });
    return data;
  } finally {
    inFlight.delete(url);
  }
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
  inFlight.clear();
}
