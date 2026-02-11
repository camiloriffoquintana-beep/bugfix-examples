# Bug: TypeError on null address — missing type narrowing

## Symptom

`toUserSummary()` and `findUsersInCity()` crashed at runtime with:

```
TypeError: Cannot read properties of null (reading 'city')
```

The TypeScript compiler did **not** catch this because the `User` type
marks `address` as `Address | null`, but the code accessed `address.city`
without narrowing the type first.

## Root cause

The original `formatLocation` function skipped the null check:

```typescript
// BUGGY — no null guard
export function formatLocation(address: Address | null): string {
  return `${address.city}, ${address.country} (${address.zipCode})`;
}
```

Similarly, `findUsersInCity` filtered without guarding:

```typescript
// BUGGY — crashes on users with null address
return users.filter((user) =>
  user.address.city.toLowerCase() === city.toLowerCase()
);
```

TypeScript's strict mode *would* flag this with `strictNullChecks`, but
the project had it disabled.

## Fix

1. Added explicit null guards before accessing properties:

```typescript
if (address === null) {
  return "Unknown location";
}
```

2. Used nullish coalescing for nested nulls:

```typescript
const zip = address.zipCode ?? "N/A";
```

3. Enabled `strictNullChecks` in `tsconfig.json` to prevent future
   occurrences.

## Test that caught it

```typescript
it("handles user with null address", () => {
  const summary = toUserSummary(userNoAddress);
  expect(summary.location).toBe("Unknown location");
  // was: TypeError: Cannot read properties of null
});
```
