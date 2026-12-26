# LostLens · Phase II review branch

Local demonstration only. Use synthetic UCP-format addresses and dummy photos. Do not expose the development server to the internet.

1. Use Node 24 and pnpm 11. Run pnpm install --frozen-lockfile and node setup.cjs.
2. Run pnpm dev -p 3210 and visit http://127.0.0.1:3210. The demo uses development.sqlite unless LL_FILE is overridden.
3. Register two students and a staff member. To prepare a local reviewer, register another account and run node --env-file=.env.local setup.cjs reviewer@ucp.edu.pk with LL_FILE set explicitly to your local SQLite filename. Public registration cannot grant admin rights.
4. To test, run pnpm test and python -m pytest planning after installing pytest. The Python exercise is a scoring rule, not a matching engine.
5. For the optional Chrome exercise install Playwright, use an empty local-only database and set LL_FILE to the same filename as the running server. Run node browser.cjs. This inserts disposable users and posts, promotes a dummy reviewer and writes screenshots to ../qa-shots.

## Cloud integration
The included SQL defines the three core tables. The LostLens Supabase project already has both migrations. For a fresh database, review and apply 001.sql and 002_security.sql together. The server connection must have sufficient rights for RLS. Set DATABASE_URL, CLOUDINARY_URL, NEXTAUTH_URL and NEXTAUTH_SECRET in a private environment. Never commit credentials. Do not use a privileged production database account for a public service.

## Review limits
Local photos use data URLs. The optional remote upload path has not been exercised. Report deletion is logical. Admin decisions require users to refresh to see changes. Browse filters are client-side. Session expiry, browser compatibility, abuse controls, concurrency, remote database permissions, backup and performance checks remain open. No live AI, camera, match email or statistics service. Access depends on a typed university-domain address, not mailbox verification.

## Verification checkpoint

Editable screens: https://www.figma.com/design/kvqUPQ8l1asjJDmNjOeE8D

- US-01/02: registration validation, duplicate account, role restrictions, correct and incorrect password, logout.
- US-03/04: Chrome submitted both reports with a generated PNG. Local photos are decoded, resized and encoded as JPEG. Tests also cover a forged PNG header, a GIF, size limits and optional lost photos.
- US-14: staff denial before verification, rejection message and posting after approval.
- US-06: combined location, date and category filter, empty results and reset. Browse checked at 390 px.
- US-13: deactivate, close, logical delete, approve, reject and collect.
- US-08: competing claims, duplicate protection, owner-visible status after collection.
- US-09: fourth claim in a day and two earlier rejections. Flags are hidden from the claimant and do not block an approval.
- 24 Jest cases passed. Chrome completed the local workflow. Supabase rejected duplicate active claims and a second winner in a separate rolled-back SQL check. No anonymous read grant on claims.
- Pending: actual website connection to hosted PostgreSQL and Cloudinary. The local server uses SQLite without those settings. No hosted end-to-end result is claimed.
