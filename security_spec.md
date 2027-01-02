# ArtVerse Security Specification & Red-Team Payloads

## 1. Core Data Invariants
1. **Role & Privilege Escalation Prevention:** A user creating or updating `/users/{userId}` can never set `role: 'admin'` or modify `isActive` unless they are already verified as an Admin.
2. **PII Isolation:** `/users/{userId}` contains `email` and `phone`. Only `request.auth.uid == userId` or `isAdmin()` may read `/users/{userId}`. Public creator listings live in `/creatorProfiles` with zero PII.
3. **Participant-Scoped Transactions:** `/customRequests`, `/quotations`, `/orders`, `/orders/{orderId}/updates`, and `/payments` are readable/listable ONLY when `resource.data.customerId == request.auth.uid`, `resource.data.creatorUid == request.auth.uid`, or `isAdmin()`.
4. **Master Gate on Subcollections:** `/orders/{orderId}/updates/{updateId}` validates parent `/orders/{orderId}` ownership (`customerId` or `creatorUid`) via `get()`.
5. **Terminal State Locking:** Delivered/confirmed orders and rejected/accepted quotations cannot be arbitrarily overwritten by non-admins.
6. **Temporal & ID Integrity:** All path IDs enforce `^[a-zA-Z0-9_-]{1,128}$` and all strings/arrays have explicit max-size caps.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Role Escalation:** Customer updates `/users/cust_1` with `{ role: "admin" }`.
2. **PII Blanket Read:** Signed-in user reads `/users/other_uid` or lists `/users`.
3. **Ghost Field Injection on Creator:** Creator updates `/creatorProfiles/cr_1` with `{ isVerified: true }` or `{ ratingAvg: 5.0 }`.
4. **Email Spoofing Admin Bypass:** User with `email: "mohanaj2006@gmail.com"` and `email_verified: false` reads `/reports`.
5. **Orphaned Artwork Spoof:** Creator A creates `/artworks/art_x` with `ownerUid: "creator_B_uid"`.
6. **Unauthorized Request Snooping:** Customer C lists `/customRequests` without scoping to `customerId == uid`.
7. **Customer Tampering Quotation Price:** Customer updates `/quotations/qt_1` with `{ amount: 1 }`.
8. **Creator Self-Accepting Quote:** Creator updates `/quotations/qt_1` with `{ status: "accepted" }`.
9. **Path ID Poisoning:** User writes `/wishlists/` with a 500-char junk ID containing `/` or spaces.
10. **Unbounded Array / Payload Exhaustion:** User writes `/customRequests/req_x` with `referenceImages` array of 25 items or 50KB description.
11. **Fake Verified Payment Injection:** Customer writes `/payments/pay_fake` with `{ signatureVerified: false }` or `{ customerId: "someone_else" }`.
12. **Review Fraud on Unowned Order:** User writes `/reviews/rev_fake` referencing an order belonging to another customer.
