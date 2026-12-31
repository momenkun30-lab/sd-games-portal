# Security Specification — SD Games (ألعاب اس دي)

## Data Invariants
1. Only verified administrators (`isAdmin()`) can create, update, or delete `/games/{gameId}` and `/screenshots/{screenshotId}`.
2. Public visitors can read `/games/{gameId}`, `/stats/{gameId}`, and `/screenshots/{screenshotId}`.
3. Public visitors can increment `/stats/{gameId}` **strictly by +1** per request (no decrements, no arbitrary jumps, no extra shadow fields).
4. `/download_logs/{logId}` is append-only for public visitors and readable/deletable only by administrators (no visitor scraping of download history).
5. `/admins/{uid}` is strictly read-only from clients; no self-promotion is permitted.
6. All timestamps on writes must equal `request.time`.

## Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/games/gedaref-zero-hour` altering `downloadUrl`.
2. Authenticated non-admin write to `/games/gedaref-zero-hour` altering `titleAr`.
3. Spoofed admin email with `email_verified: false` writing to `/screenshots/s1`.
4. Counter inflation attack: updating `/stats/gedaref-zero-hour` with `totalDownloads: existing + 999`.
5. Counter reset attack: non-admin updating `/stats/gedaref-zero-hour` with `totalDownloads: 0`.
6. Shadow field attack: updating `/stats/gedaref-zero-hour` with extra field `isHacked: true`.
7. Negative counter attack: creating `/stats/gedaref-zero-hour` with `totalDownloads: -5`.
8. Invalid device type on `/download_logs/l1`: `{ deviceType: "smart_fridge", ... }`.
9. Client timestamp forgery on `/download_logs/l1`: `createdAt` set to a past timestamp instead of `request.time`.
10. Unauthorized list query on `/download_logs` by anonymous or non-admin user.
11. Self-promotion write to `/admins/{attackerUid}` with `{ active: true }`.
12. Resource poisoning: injecting a 10KB string into `{gameId}` or `imageUrl` > 1000 chars.
