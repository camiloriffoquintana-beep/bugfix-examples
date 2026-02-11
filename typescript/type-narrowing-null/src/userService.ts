/**
 * User service that fetches and transforms user data.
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
 */
export function formatLocation(address: Address | null): string {
  // BUG: no null check — crashes when address is null
  return `${address!.city}, ${address!.country} (${address!.zipCode})`;
}

/**
 * Find users in a specific city from a list.
 */
export function findUsersInCity(users: User[], city: string): User[] {
  // BUG: no null guard — crashes on users without address
  return users.filter((user) => {
    return user.address!.city.toLowerCase() === city.toLowerCase();
  });
}
