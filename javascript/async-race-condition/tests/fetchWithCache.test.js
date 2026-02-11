import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchWithCache, clearCache } from "../src/fetchWithCache.js";

// Mock global fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  };
}

beforeEach(() => {
  clearCache();
  mockFetch.mockReset();
});

describe("fetchWithCache", () => {
  it("fetches and returns JSON data", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ id: 1 }));

    const data = await fetchWithCache("https://api.example.com/item/1");

    expect(data).toEqual({ id: 1 });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("returns cached data on second call", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ id: 1 }));

    await fetchWithCache("https://api.example.com/item/1");
    const data = await fetchWithCache("https://api.example.com/item/1");

    expect(data).toEqual({ id: 1 });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("throws on HTTP error", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse(null, 404));

    await expect(
      fetchWithCache("https://api.example.com/missing")
    ).rejects.toThrow("HTTP 404");
  });
});

describe("race condition fix", () => {
  it("deduplicates concurrent requests for the same URL", async () => {
    /**
     * BUG: Before the fix, two concurrent calls to the same URL
     * would both trigger fetch(), wasting bandwidth and risking
     * inconsistent results if the API returned different data.
     */
    let resolveFirst;
    const slowResponse = new Promise((resolve) => {
      resolveFirst = resolve;
    });
    mockFetch.mockReturnValueOnce(slowResponse);

    // Fire two requests concurrently — don't await yet
    const p1 = fetchWithCache("https://api.example.com/slow");
    const p2 = fetchWithCache("https://api.example.com/slow");

    // Resolve the single fetch
    resolveFirst(jsonResponse({ result: "ok" }));

    const [r1, r2] = await Promise.all([p1, p2]);

    expect(r1).toEqual({ result: "ok" });
    expect(r2).toEqual({ result: "ok" });
    expect(mockFetch).toHaveBeenCalledTimes(1); // BUG: was 2 before fix
  });

  it("cleans up in-flight tracker after failure", async () => {
    mockFetch.mockRejectedValueOnce(new Error("network error"));
    mockFetch.mockResolvedValueOnce(jsonResponse({ retry: true }));

    await expect(
      fetchWithCache("https://api.example.com/flaky")
    ).rejects.toThrow("network error");

    // Second attempt should work — not stuck on failed in-flight promise
    const data = await fetchWithCache("https://api.example.com/flaky");
    expect(data).toEqual({ retry: true });
  });

  it("does not share in-flight requests across different URLs", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ a: 1 }))
      .mockResolvedValueOnce(jsonResponse({ b: 2 }));

    const [r1, r2] = await Promise.all([
      fetchWithCache("https://api.example.com/a"),
      fetchWithCache("https://api.example.com/b"),
    ]);

    expect(r1).toEqual({ a: 1 });
    expect(r2).toEqual({ b: 2 });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe("cache TTL", () => {
  it("refetches after TTL expires", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ v: 1 }))
      .mockResolvedValueOnce(jsonResponse({ v: 2 }));

    await fetchWithCache("https://api.example.com/data", { ttl: 50 });

    await new Promise((r) => setTimeout(r, 60));

    const data = await fetchWithCache("https://api.example.com/data", {
      ttl: 50,
    });
    expect(data).toEqual({ v: 2 });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
