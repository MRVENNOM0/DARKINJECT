# Security Specification

## Data Invariants
1. A user can only access their own profile and inventory.
2. A purchase record must include a valid product ID and price.
3. User balance (credits) can only be updated if the user is authenticated as the owner.
4. Admins have root access to all collections for management purposes.

## The Dirty Dozen Payloads
1. Attempt to set `credits` on another user's profile.
2. Attempt to read another user's `purchases` subcollection.
3. Attempt to create a `purchase` record for another user.
4. Attempt to update a `product` price (non-admin).
5. Attempt to delete a `category` (non-admin).
6. Attempt to inject a purchase record with a massive string in `productName`.
7. Attempt to set own `credits` to 1,000,000 without a transaction.
8. Attempt to bypass `isOnline` heartbeat for another user.
9. Attempt to create a product with a negative price.
10. Attempt to delete another user's account.
11. Attempt to list all `user_status` documents (should be restricted to admin).
12. Attempt to use a malformed ID for a product.

## Rules Draft Strategy
1. Global deny.
2. Helper functions for `isSignedIn`, `isOwner`, `isAdmin`.
3. Validation functions for `Product`, `Category`, `UserStatus`, `Purchase`.
4. Specific match blocks for each collection and subcollection.
