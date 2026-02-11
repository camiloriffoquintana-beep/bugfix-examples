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

describe("formatLocation", () => {
  it("formats address with zip", () => {
    expect(formatLocation(userWithAddress.address)).toBe(
      "Concepción, Chile (4030000)"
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
});

describe("findUsersInCity", () => {
  it("finds users in a city (case-insensitive)", () => {
    const result = findUsersInCity([userWithAddress], "concepción");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Ana Torres");
  });

  it("returns empty array when no match", () => {
    const result = findUsersInCity([userWithAddress], "Tokyo");
    expect(result).toEqual([]);
  });
});
