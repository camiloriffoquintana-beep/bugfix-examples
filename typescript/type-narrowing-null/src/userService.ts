/**
 * User service that fetches and transforms user data.
 *
 * Demonstrates a common TypeScript bug: accessing properties on a
 * potentially null value without proper type narrowing.
 */

export interface User {
  id: number;
  name: string;
  email: string;
  address: Address | null;
}

export interface Address {
  street: string;
  city: string;
  country: string;
  zipCode: string | null;
}

export interface UserSummary {
  displayName: string;
  location: string;
  contactEmail: string;
}

/**
 * Transform a raw User into a display-friendly summary.
 *
 * Handles null address and null zipCode gracefully.
 */
export function toUserSummary(user: User): UserSummary {
  return {
    displayName: user.name,
    location: formatLocation(user.address),
    contactEmail: user.email,
  };
}

/**
 * Format a user's location for display.
 *
 * Returns "Unknown location" when address is null, and handles
 * null zipCode within a valid address.
 */
export function formatLocation(address: Address | null): string {
  if (address === null) {
    return "Unknown location";
  }

  const zip = address.zipCode ?? "N/A";
  return `${address.city}, ${address.country} (${zip})`;
}

/**
 * Find users in a specific city from a list.
 *
 * Safely skips users without an address instead of crashing.
 */
export function findUsersInCity(users: User[], city: string): User[] {
  return users.filter((user) => {
    if (user.address === null) {
      return false;
    }
    return user.address.city.toLowerCase() === city.toLowerCase();
  });
}
