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
