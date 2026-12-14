# WEB-011 Private hosting proposal (draft, 14 Dec 2026)

Status: proposal only. Nothing is deployed, no account is created and nothing is bought.
Every step marked **OWNER** needs the owner's explicit approval.

## What is hosted
`dist/web/`, built by `build-release.sh` from an explicit inclusion list:

| File | Size | Notes |
|---|---|---|
| index.html, resources.js | ~40 KB | page plus WEB-003A folder import |
| build/ezeus.js, build/ezeus.wasm | 13 MB | engine (GPL-3.0) |
| LICENSE.txt, source/ (patches + README) | small | GPL source offer |
| _headers, version.json | tiny | cache rules, build id |

There are no game files, audio, .e packs, saves or development endpoints. The script checks this at build time, including the inside of the wasm/js. Each player selects their own folders, which are cached in their browser.
No server-side code and no database. COOP/COEP headers are not needed (single-threaded build).

## Recommendation: Cloudflare Pages + Cloudflare Access (email allowlist)

| Item | Fact (checked 14 Dec 2026) | Fit |
|---|---|---|
| Pages file size limit | 25 MiB per file ([limits](https://developers.cloudflare.com/pages/platform/limits)) | wasm is 13 MB: OK, 12 MB headroom |
| Pages file count | 20,000 per site on Free ([changelog](https://developers.cloudflare.com/changelog/2026-01-23-pages-file-limit-increase/)) | we have ~12 files |
| Pages static bandwidth | Free plan; static requests are not billed | ~13 MB per teammate per new build |
| Access (Zero Trust) | Free plan $0 up to 50 users; then $7/user/month ([Cloudflare plans](https://www.cloudflare.com/plans/sase-zero-trust/)) | team is well under 50 |
| Login method | email one-time PIN, so no passwords to manage | **verify in dashboard** that it is on the Free plan |

**Estimated monthly cost: $0** (free Pages plus free Access, under 50 users). Optional: a custom domain (~$10/year) is not needed; `*.pages.dev` works.

### Alternative: Vercel
Hobby plan cannot use password protection; Pro adds $20 per protected project per month ([Vercel docs](https://vercel.com/docs/deployment-protection/usage-and-pricing)). Vercel Authentication requires every teammate to be a member of the Vercel team (Pro seats). This costs more and is a worse fit for an email allowlist. Not recommended.

### Not recommended
A shared password or obscure URL only (DEC-021 asks for an email allowlist). Exposing the owner's Mac or a tunnel (it would distribute game files).

## Authentication flow (teammate)
1. Open `https://zeuslab-<name>.pages.dev`. Cloudflare Access asks for their email.
2. If the email is on the allowlist, they receive a one-time code and enter it. The session lasts up to the configured duration (suggested 30 days).
3. The page asks once for their game folders (WEB-003A). After that: sign in, then Play.

## Deployment procedure (after OWNER approval)
1. **OWNER**: create, or let Claude create with explicit permission, a Cloudflare account. Claude never handles the password.
2. `bash build-web.sh all && bash build-release.sh` (must print `WEB-012 verification: PASS`).
3. **OWNER approval of the exact build id**, then deploy `dist/web` as a direct upload: `npx wrangler pages deploy dist/web --project-name zeuslab` (or drag and drop in the dashboard). No Git connection, so nothing from the repo except `dist/web` is ever sent.
4. **OWNER**: Zero Trust, Access, Applications: add a self-hosted application for the pages.dev hostname, including preview hosts (`*.zeuslab.pages.dev`). Policy: Allow, emails = the teammate list. Login method: one-time PIN.
5. Verify, from a private window, every row below. Access must be enforced by Cloudflare before any file is delivered, never by a login screen in our JavaScript.
   Note (DEC-024): enabling the Pages project's "preview access" protects preview deployments only. The production `zeuslab.pages.dev` hostname (and any custom domain) needs its own Access application.

| Test | Expected |
|---|---|
| Invited email | access granted |
| Uninvited email | access denied |
| Production URL, not signed in | sign-in required |
| Direct `/build/ezeus.wasm` and `/build/ezeus.js` | sign-in required |
| Preview deployment URL (`<hash>.zeuslab.pages.dev`) | sign-in required, or previews disabled |
| Alternative hostnames / custom domain | protected or disabled |
| Expired session | sign in again |
| Older deployment URL | protected or inaccessible |

## Updates and rollback
- Every deploy has an immutable URL and keeps the previous builds. Rollback = "Rollback to this deployment" in the Pages dashboard (one click), or redeploy an older `dist/web`.
- The origin stays the same, so saves (IndexedDB) and prepared game files survive updates. The engine files carry the build id in their URL, so browsers fetch a new engine exactly once.
- Format changes to the resource cache bump `FORMAT` in resources.js. Players are then asked to select their folders again; saves are kept.

## Save portability
Each website address has its own browser storage, so saves made on the local test address (127.0.0.1:8765) do not appear on the hosted site by themselves. Use **Export saves** (one .json file on the player's computer) and then **Import saves** on the new site before pressing Start. Tested: export, import on a fresh address and re-export give identical files.

## Source distribution (GPL-3.0)
The site serves `LICENSE.txt` and `source/` (upstream commit + ZeusLab patches + build notes), which satisfies the offer of corresponding source for the wasm we convey. Sharing is limited to invited teammates. **OWNER/PM**: decide whether the full ZeusLab repo should also be shared with them.

## Remaining dependencies before the first teammate test (WEB-013)
1. **Runtime packs**: each teammate still needs the eZeus runtime folder (interface.e, i30.e, XMLs, Fonts...). The GOG install alone is not enough until WEB-003B. Owner decision needed on how teammates obtain it; the owner's copy is "unverified" under DEC-018 and is not hosted.
2. **Game ownership**: ChatGPT advises each teammate owns Zeus + Poseidon (GOG personal-use terms).
3. **Safari check of the real folder picker**: tested in Chrome via the same pipeline; the picker itself needs a human click (owner, then Tester 1).
4. **Windows check** (Tester 2, Chrome/Edge).
5. **OWNER approvals**: account, deployment, allowlist emails.
