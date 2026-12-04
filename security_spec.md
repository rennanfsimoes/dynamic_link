# Security Specification (`firestore.rules`)

## 1. Data Invariants
1. A `/users/{userId}` document can only be created or updated by an authenticated user whose `request.auth.uid == userId` and `email_verified == true` (or an admin), with immutable `id` and `createdAt`.
2. A `/users/{userId}/profiles/{profileId}` document requires parent `/users/{userId}` to exist (`exists()`), enforces `userId == request.auth.uid`, and forbids cross-user reads/writes.
3. A `/users/{userId}/subscriptions/{subscriptionId}` document is read-only to the owner and admins; client writes are always denied.
4. An `/apps/{appId}` document must have `ownerUserId == request.auth.uid` on creation, enforces valid slug (`^[a-z0-9-]+$`), immutable `ownerUserId`/`createdAt`, and blocks updates once `deletedAt != null`.
5. An `/apps/{appId}/platforms/{platformId}` document obeys the Master Gate: parent `/apps/{appId}` must exist, not be soft-deleted, and belong to `request.auth.uid`.
6. A `/dynamic_links/{linkId}` document requires parent `/apps/{incoming().appId}` to exist and belong to `request.auth.uid`; `appId`, `ownerUserId`, and `createdAt` are immutable on update.
7. A `/dynamic_links/{linkId}/events/{eventId}` document can only be read by the parent link owner or admins; client writes are denied.
8. `/admins/{userId}` documents cannot be written from clients (no self-assigned RBAC privileges).

## 2. "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Identity Spoofing on User Create**: Write `/users/victim_uid` while signed in as `attacker_uid` with `id: "victim_uid"`.
2. **Email Verification Spoof**: Attempt write to `/users/admin_uid` or `/apps/app_1` when `request.auth.token.email_verified == false`.
3. **Shadow Field Injection on User**: Create `/users/user_1` including undocumented field `isAdmin: true`.
4. **Cross-User PII Read**: Signed in as `user_a`, `get(/users/user_b)` or `list(/users)`.
5. **Blanket List Query Bypass**: Run `collection(db, 'apps')` or `collection(db, 'dynamic_links')` without `where('ownerUserId', '==', uid)`.
6. **Subscription Forgery**: Attempt `setDoc` on `/users/user_1/subscriptions/sub_1` with `status: "active"`.
7. **Orphaned Profile Write**: Create `/users/user_1/profiles/p_1` before `/users/user_1` exists.
8. **Orphaned Dynamic Link Write**: Create `/dynamic_links/link_1` referencing nonexistent or someone else's `appId`.
9. **Path ID Poisoning**: Create `/apps/../../../etc/passwd` or 500-char random ID violating `isValidId()`.
10. **Owner Reassignment Update**: Update `/apps/app_1` attempting to mutate `ownerUserId` or `createdAt`.
11. **Terminal Soft-Delete Mutation**: Update `/apps/app_1` after `deletedAt` is already set.
12. **Client Timestamp Forgery**: Create `/apps/app_1` with backdated `createdAt` not equal to `request.time`.
