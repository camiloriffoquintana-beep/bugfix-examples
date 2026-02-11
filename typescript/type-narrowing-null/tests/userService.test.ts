import { describe, it, expect } from "vitest";
import {
  toUserSummary,
  formatLocation,
  findUsersInCity,
  User,
} from "../src/userService";

const userWithAddress: User = {
  id: 1,
  name: "Ana Torres",
  email: "ana@example.com",
  address: {
    street: "Av. Principal 123",
    city: "Concepción",
    country: "Chile",
    zipCode: "4030000",
  },
};

const userNoAddress: User = {
  id: 2,
  name: "Carlos Pérez",
  email: "carlos@example.com",
  address: null,
};

const userNoZip: User = {
  id: 3,
  name: "Mika Lee",
  email: "mika@example.com",
  address: {
    street: "100 Main St",
    city: "Vancouver",
    country: "Canada",
    zipCode: null,
  },
};

describe("formatLocation", () => {
  it("formats address with zip", () => {
    expect(formatLocation(userWithAddress.address)).toBe(
      "Concepción, Chile (4030000)"
    );
  });

  it("returns 'Unknown location' for null address", () => {
    expect(formatLocation(null)).toBe("Unknown location");
  });

  it("shows N/A when zipCode is null", () => {
    expect(formatLocation(userNoZip.address)).toBe(
      "Vancouver, Canada (N/A)"
    );
  });
});

describe("toUserSummary", () => {
  it("creates summary from user with address", () => {
    const summary = toUserSummary(userWithAddress);

    expect(summary).toEqual({
      displayName: "Ana Torres",
      location: "Concepción, Chile (4030000)",
      contactEmail: "ana@example.com",
    });
  });

  it("handles user with null address", () => {
    /**
     * BUG: Before the fix, this crashed with:
     * TypeError: Cannot read properties of null (reading 'city')
     */
    const summary = toUserSummary(userNoAddress);

    expect(summary.location).toBe("Unknown location");
  });

  it("handles user with null zipCode", () => {
    const summary = toUserSummary(userNoZip);

    expect(summary.location).toBe("Vancouver, Canada (N/A)");
  });
});

describe("findUsersInCity", () => {
  const users = [userWithAddress, userNoAddress, userNoZip];

  it("finds users in a city (case-insensitive)", () => {
    const result = findUsersInCity(users, "concepción");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Ana Torres");
  });

  it("skips users with null address instead of crashing", () => {
    /**
     * BUG: Before the fix, this crashed when iterating over
     * userNoAddress because it tried to access null.city
     */
    const result = findUsersInCity(users, "Vancouver");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Mika Lee");
  });

  it("returns empty array when no match", () => {
    const result = findUsersInCity(users, "Tokyo");
    expect(result).toEqual([]);
  });
});
