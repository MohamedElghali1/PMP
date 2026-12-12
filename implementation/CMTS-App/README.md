# CMTS application

CMTS turns English and Egyptian Arabic construction meeting transcripts into tasks that people review and distribute to departments. The same React application covers organization, access, meetings, task review, progress, materials, workers, construction costs, reports, and the project dashboard.

## Run Local Mode

Use Node.js 24.x and run the following from the repository root in PowerShell.

```powershell
Set-Location implementation/CMTS-App
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open [the development application](http://127.0.0.1:5173). Vite proxies `/api` to Express on port 8787. The seed command is optional and supplies the fictional workspace. Registration creates a separate company with its own administrator. To configure a newly registered workspace, create a Project Manager under **Users & access**, add a department under **Organization**, then create the project and link its departments. Add a Department Head for report approval and assign department members to manage work.

The production startup serves the Local Mode frontend and API on the same origin.

```powershell
npm run build
npm start
```

Open [the production application on this computer](http://127.0.0.1:8787). Express binds to loopback. The default SQLite file is `data/cmts.sqlite`. It is migrated automatically on startup and persists across restarts. `.env.example` shows optional settings for the port, database path and Secure cookies for HTTPS. For routine loopback HTTP, keep the default cookie setting.

Express derives the actor from the session cookie and evaluates current company, project, department and role access for every protected operation. Local passwords are salted and hashed with PBKDF2-HMAC-SHA256. Sessions expire after eight hours, use HttpOnly and SameSite=Strict cookies, and are invalidated on logout or password replacement. Writes require a custom same-origin request header and the API provides no cross-origin access. SQLite foreign keys enforce entity relationships. Migrations and writes use transactions, including publication of reviewed tasks and approval history. [Node SQLite documentation](https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html) · [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)

## Run Demo Mode

```powershell
npm run dev:demo
```

To preview the static production build locally, stop any development process you no longer need and run these commands.

```powershell
npm run build:demo
npm run preview
```

Open [the static preview](http://127.0.0.1:4173). Demo Mode persists its workspace, derived credentials and session in this browser's IndexedDB. It initializes the fictional sample workspace once per origin and survives refresh or a normal browser restart. Use **Profile → Reset Demo Data** and confirm to delete that origin's demo records and restore the examples. Browser-local sign-in and permissions are simulated and provide no production security boundary. Each user of the Vercel URL has independent browser storage. Use fictional accounts and transcripts. HTTPS or a loopback address is required for browser password derivation.

### Fictional sample accounts

Select a role from the Demo Mode sign-in screen for quick access. For Local Mode after `npm run db:seed`, all five accounts use the fictional password `Northstar-Demo-2027!`.

| Role | Email |
| --- | --- |
| Company Administrator | `nadia@northstar.example` |
| Project Manager | `alex@northstar.example` |
| Department Head | `samir@northstar.example` |
| Member | `omar@northstar.example` |
| Viewer | `helen@northstar.example` |

## Vercel settings after owner approval

Import the GitHub repository in Vercel and apply these settings. The checked-in configuration covers the Vite build and SPA fallback for direct links.

| Setting | Value |
| --- | --- |
| Repository | `MohamedElghali1/PMP` |
| Root Directory | `implementation/CMTS-App` |
| Framework Preset | Vite |
| Node.js Version | 24.x |
| Install Command | `npm ci` |
| Build Command | `npm run build:demo` |
| Output Directory | `dist` |
| Environment variables | None |
| SPA rewrite | `/(.*)` to `/index.html` |

The build uses Vite's `demo` mode to select the IndexedDB adapter at compile time. Express and SQLite stay outside the browser bundle. The Vercel deployment requires neither a backend function nor an external service. [Vercel Vite guide](https://vercel.com/i/react-typescript-vite) · [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)

## Working with the application

- Upload a UTF-8 `.txt` file or paste the transcript. The app preserves the submitted text, previews Arabic right to left, and validates the 10,000-word and 2 MB limits.
- The shared rule-based extractor uses the actual transcript and authorized names, aliases and departments. It identifies action wording, preserves the source sentence, and proposes dates and priority where the wording supports them. Resolve missing department, deadline and priority before confirming. Owners can remain unassigned. The rule-based engine is a demonstration substitute for the AI planned under AC4.
- Confirmed tasks appear in their assigned departments. Parent progress averages its children. Material summaries keep units separate, worker overlaps produce warnings, and the construction ledger uses fictional construction costs.
- Reports capture source records for the chosen period when generated. The report author submits the draft, the Department Head can return or approve it, and approval routes it to the project's named manager. Saved reports retain their original figures and approval history. The dashboard reflects current records.

## Verification commands

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run test:e2e:local
```

Browser tests use Microsoft Edge. The Demo Mode tests serve the static production build on port 5178 and require no Local Mode process. Local Mode tests build and run Express on port 5179 against a temporary SQLite file. Use [the AC1–AC10 traceability matrix](TRACEABILITY.md) to review verification and the remaining academic acceptance evidence.
