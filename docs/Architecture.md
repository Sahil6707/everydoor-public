# How EveryDoor works

## A shared model, two audiences

Guide turns a selected service and available resources into a practice route and preparation list. Lab keeps the group fixed while the designer changes a draft. The home page uses the fictional grant, so a visitor can see the effect before editing anything. No eligibility assessment runs. Estimates describe projected routes, including steps an applicant cannot reach.

| Boundary | What happens |
| --- | --- |
| src/models.ts and src/domain.ts | Define the four services, practice personas and schema. Validate input before simulation. Treat estimates and examples separately from issuer instructions. |
| src/engine.ts and src/planner.ts | Evaluate requirements and branches, explain blockers and compare bounded combinations. See [ranking and limits](Release.md). |
| src/ui.ts, src/workspace.ts and src/i18n.ts | Render the journey and editing tools, handle language and account actions, and expose local exports. The guest edition works without an account service. |
| src/history.ts | Validate restored versions. Local history is device storage, shared by anyone using the same browser profile and origin. Never enter personal information. |
| build.mjs and dev.mjs | Assemble fonts, illustration, styles and protected module into a standalone HTML file. The watched loopback server serves the app at the root. See [integrity tests](Startup.md). |
| connected.mjs and amplify.jsonc | Add the account script and configured API origin for the separate hosted build. Only the publishable key belongs here. Publish site/ alone after clearance. |

## Account data flow

The account panel obtains the SDK session through src/backend.ts. A workflow save sends a validated model. A comparison also captures the baseline, group and preference. The session subject from the active panel must match the one the workflow adapter checks immediately before data access. A change detected after a request invalidates the response. A timeout cannot prove a write failed. Check history before retrying.

The two migrations in migrations/ create workflow_versions and comparisons. PostgreSQL derives owner_id from auth.uid(). Column grants exclude owner assignment. Row-level policies restrict reads, inserts and deletes. Clients have no update grant. The API returns up to 40 recent entries per table and the adapter merges them into the latest 40. This display limit does not prune cloud storage. Deletion of the underlying user cascades to owned rows.

These client checks cannot replace server enforcement or guarantee cancellation of an in-flight request. Verify token renewal, concurrent tabs, revoked sessions and cross-user isolation on the real service. Sign-out resets the working draft. Device saves remain separate. A lost connection leaves the guest tools available in an already loaded app. Use the standalone file for a cold offline start.

## Guest release boundary

The inlined TypeScript modules share the same model and deterministic engine. `src/experience.ts` adds hash navigation, scroll restoration, Guide illustrations and the interactive method example. `src/experience.css` scopes their layout, motion preferences and responsive controls. Navigation uses browser history and a known set of fragments. An unknown entry falls back to Home. Keeping the route in the fragment lets a single HTML file open at any supported page without rewriting requests on the server.

The Guide rehearsal and Lab operate on practice values. A completed checklist means the reader reviewed those items. The current draft and explicit version saves have different lifetimes. Back and Forward move between pages. Undo changes the draft. History loads local saves. The process comparison measures a change on a fixed test group, including any regressions.

`npm run guest` checks a single executable module against the CSP and integrity hash, excludes account code and checks the output directory. Only `index.html` goes to the prebuilt ZIP. All typography and artwork needed for the story are local. No service worker caches a first hosted visit. An offline file can start without a request. The optional connected build and its SQL never enter this ZIP.
