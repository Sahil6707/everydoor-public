# Amplify Gen 3 | Local work and release gates

## Development record

On 24 December 2026, the Windows environment verified CLI 2.44.8, Node 24.15.0 and the everydoor profile through STS. Agent Toolkit installed aws-amplify v3 for Codex. Discovery after restart was unavailable, so the installed SKILL.md and its local references were opened manually. The credential check in getting-started.md returned exit 255 in the restricted terminal. That error did not invalidate the separate successful Windows STS check.

The agent used backend-local-setup.md and local init help to scaffold only local files. These two commands both returned 0.

```powershell
$env:AWS_PROFILE = 'everydoor'
$env:AWS_AMPLIFY_TELEMETRY = '0'
aws amplifygen3 local init --type fullstack --skip-install
aws amplifygen3 local migration create --description "private workflow versions"
```

These are historical commands. Do not rerun init over an existing project. The first command produced amplify.jsonc and private local files. The second generated migrations/20261224130304_private_workflow_versions.sql. The initial generated public config specifies npm ci, npm run build and dist. The SQL was authored using backend-auth-grants-rls.md and the migration rules. The storage adapter follows backend-sdk-client.md. Those local commands did not create a cloud app.

## What made it into this release

[Windows installation record](proof/skill-v3.txt) · [Official agent instructions](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)

The retained Windows check records the version, file hash and Agent Toolkit registration following installation with `aws agent-toolkit add-skill --skill-name aws-amplify`. On 29 December the installed v3 instructions and deployment and logging references were opened manually again. No new installation was needed. The earlier scaffold was superseded by the two ordered migrations now under `migrations/`.

- The ownership guidance is visible in the migrations. Database defaults assign the owner. Grants constrain writes. Row policies isolate reads and deletes. See `tests/postgres.mjs` for the local exercise.
- The SDK boundary in `src/backend.ts` checks the active session around data operations. An account switch can invalidate a response even if a write already succeeded. The connected edition remains separate and has no verified hosted integration.
- The [manual deployment](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html) guidance led to a guest-only prebuilt file. `tools/guest.mjs` rejects an account script, an API connection directive or extra output files. The package omits the full-stack config, SQL and account client. Its only entry is `index.html`.
- Verify the actual [access logging settings](https://docs.aws.amazon.com/amplify/latest/userguide/using-access-logs.html) and [plan limits](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) separately. A public URL does not establish an account's current financial settings.
