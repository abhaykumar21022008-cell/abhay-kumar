# Gyan Dhara Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin Authority**: Only the verified primary admin (`abhaykumar21022008@gmail.com` with `email_verified == true`) or UIDs explicitly registered in `/admins/{uid}` may create, edit, or delete public coaching catalog documents (`academy_settings`, `hero_slides`, `topper_posters`, `offline_results`, `courses`, `classes`, `notes`, `live_sessions`, `tests`, `quiz_questions`, `notices`, `notifications`) and directory records (`managed_users`).
2. **Public Content Readability**: Students opening any browser or shared link can read (`get`/`list`) public non-PII academic collections where `isPublic == true`.
3. **PII Isolation**: `managed_users`, `login_users`, `payments`, and `tickets` are strictly denied to anonymous readers; only `isAdmin()` or the authenticated `ownerUid`/`request.auth.uid` (for their own record) can access them. `blocked_identities` stores only non-reversible SHA-256 identity hashes (`allow list: if false`) so login checks work without exposing PII.
4. **Strict Field & Boundary Checks**: Every write uses `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars), strict key allowlists (`hasAll` + `hasOnly`), size limits on strings/arrays, and server timestamp checks (`request.time`) on `updatedAt`.
5. **Default-Deny Net**: Unmatched paths deny all reads and writes.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/offline_results/offres-1` (no `request.auth`).
2. Signed-in non-admin user updating `/academy_settings/main` with `homeTopBannerMode: "result"`.
3. Signed-in user with unverified email (`email: "abhaykumar21022008@gmail.com"`, `email_verified: false`) writing to `/topper_posters/p1` (Email Spoofing Test).
4. Shadow update on `/offline_results/r1` injecting extra ghost field `isVerified: true` (Shadow Update Test).
5. Value poisoning on `/academy_settings/main` sending `homeTopBannerMode: "hacked"` or 1MB `brandName`.
6. Resource poisoning using >128 char or slash-containing document ID on `/courses/...`.
7. Unauthenticated `list` or `get` on `/managed_users`, `/login_users`, or `/payments` (PII Blanket Test).
8. Student A trying to read Student B's payment in `/payments/pay-b` where `ownerUid != request.auth.uid`, or blocked student trying to overwrite `status: "active"` in `/login_users/{uid}`.
9. Student creating `/payments/pay-1` with `ownerUid` set to another user's UID (Identity Spoofing).
10. Student updating `/homework/hw-1` from `graded` back to `submitted` or altering `marks` (Terminal State Locking & Action-Based Update).
11. Unauthenticated user writing `/admins/{uid}` or `/blocked_identities/{key}` to escalate privileges or unblock themselves (Self-Assigned Role Prevention).
12. Client writing a forged past/future timestamp in `updatedAt` instead of `request.time`.
