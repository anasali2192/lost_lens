# LostLens · Phase II review branch

Local demonstration only. Use synthetic UCP-format addresses and dummy photos. Do not expose the development server to the internet.

1. Use Node 24 and pnpm 11. Run pnpm install --frozen-lockfile and node setup.cjs.
2. Run pnpm dev -p 3210 and visit http://127.0.0.1:3210. The demo uses development.sqlite unless LL_FILE is overridden.
3. Register two students and a staff member. To prepare a local reviewer, register another account and run node --env-file=.env.local setup.cjs reviewer@ucp.edu.pk with LL_FILE set explicitly to your local SQLite filename. Public registration cannot grant admin rights.
4. To test, run pnpm test and python -m pytest planning after installing pytest. The Python exercise is a scoring rule, not a matching engine.
5. For the optional Chrome exercise install Playwright, use an empty local-only database and set LL_FILE to the same filename as the running server. Run node browser.cjs. This inserts disposable users and posts, promotes a dummy reviewer and writes screenshots to ../shots.

## Cloud integration
The included SQL defines the three core tables. For Supabase, review and apply 001.sql and 002_security.sql together in a private project. The server connection must have sufficient rights for RLS. Set DATABASE_URL, CLOUDINARY_URL, NEXTAUTH_URL and NEXTAUTH_SECRET in a private environment. Never commit credentials. Do not use a privileged production database account for a public service.

## Review limits
Local photos use data URLs. The optional remote upload path has not been exercised. Report deletion is logical. Admin decisions require users to refresh to see changes. Browse filters are client-side. Session expiry, browser compatibility, file decoding, abuse controls, concurrency, remote database permissions, backup and performance checks remain open. No live AI, camera, match email or statistics service. Access depends on a typed university-domain address, not mailbox verification.
