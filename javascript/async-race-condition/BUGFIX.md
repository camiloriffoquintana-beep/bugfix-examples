# Bug: Race condition in fetch cache — duplicate network requests

## Symptom

Two components calling `fetchWithCache("/api/user/1")` at the same time
triggered **two separate `fetch()` calls** instead of sharing one. This
caused:

- Wasted bandwidth (double requests)
- Potential inconsistency if the API returned different data between calls
- Failed in-flight requests getting stuck in the tracker, blocking retries

## Root cause

The original implementation only checked the **resolved cache**, not
in-flight requests:

```javascript
// BUGGY — no deduplication of concurrent calls
export async function fetchWithCache(url) {
  const cached = cache.get(url);
  if (cached) return cached.data;

  const data = await fetch(url).then(r => r.json());
  cache.set(url, { data, timestamp: Date.now() });
  return data;
}
```

Two concurrent calls both see `cache.get(url)` as empty and both fire
`fetch()`.

## Fix

Track in-flight promises in a separate `Map`. If a request for the same
URL is already in progress, return the existing promise instead of starting
a new one. Clean up the tracker in a `finally` block so failures don't
permanently block the URL.

```javascript
const inFlight = new Map();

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
```

## Test that caught it

```javascript
it("deduplicates concurrent requests for the same URL", async () => {
  const p1 = fetchWithCache("https://api.example.com/slow");
  const p2 = fetchWithCache("https://api.example.com/slow");

  // ... resolve the single fetch ...

  expect(mockFetch).toHaveBeenCalledTimes(1); // was 2 before fix
});
```
