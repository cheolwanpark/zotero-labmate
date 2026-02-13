# AGENTS

Operational guide for coding agents working in `zotero-labmate-plugin`.

## Scope

- Work only inside this repository.
- Do not modify `../zotero-plugin-template`.
- Treat `refs/` as local reference material only; it is git-ignored here.
- Do not commit `.env` contents, machine paths, or credentials.

## Current Project Status

- The plugin now includes a real auth baseline (not boilerplate-only).
- Command palette auth entrypoint is intentionally a single command:
  - `Open Auth Setting`
- Auth UX orchestration is in `src/modules/authDialog.ts`.
- Auth transport is device-code flow handled in `src/modules/codexAuth.ts`.
- Sidebar auth module is status-only (not connect/disconnect controls).
- PDF action flow checks auth and remains scaffold-level for prompt execution.

## Important Paths

- `src/index.ts`: global bootstrap wiring.
- `src/hooks.ts`: lifecycle dispatchers (startup/shutdown/window hooks).
- `src/modules/`: feature modules.
- `src/utils/`: shared helpers.
- `addon/`: static plugin assets and manifest resources.
- `typings/`: global/generated type declarations.
- `test/`: Mocha tests executed through scaffold harness.

## Setup

1. `cp .env.example .env`
2. Set `ZOTERO_PLUGIN_ZOTERO_BIN_PATH` in `.env`.
3. Set `ZOTERO_PLUGIN_PROFILE_PATH` in `.env`.
4. `npm install`

## Build, Lint, And Test Commands

- `npm start`
  - Dev mode with rebuild and hot reload.
- `npm run build`
  - Production build + `tsc --noEmit`.
- `npm run lint:check`
  - Prettier check + ESLint.
- `npm run lint:fix`
  - Prettier write + ESLint fix.
- `npm run test`
  - Test runner in watch mode.
- `npm run test -- --no-watch`
  - Run once and exit.
- `npm run test -- --abort-on-fail --no-watch`
  - Run once and stop on first failure.

## Running A Single Test

`zotero-plugin test` has no direct `--file` flag.
Use one of these workflows:

1. Preferred quick workflow
   - Add `describe.only(...)` or `it.only(...)` to the target test.
   - Run `npm run test -- --no-watch`.
2. File-scoped workflow
   - Temporarily set `test.entries` in `zotero-plugin.config.ts` to one test file.
   - Run `npm run test -- --no-watch`.
   - Revert `test.entries` before commit.

## Architecture Conventions

- Keep `src/hooks.ts` as dispatch-only; move logic into modules.
- Register/unregister UI cleanly on startup/shutdown.
- Close dialog windows on unload/shutdown (`addon.data.dialog`).
- Prefer extending existing modules over creating parallel feature paths.
- Keep auth flow centralized instead of split across multiple UI entrypoints.

## Auth Guardrails

- Keep exactly one command palette auth command: `Open Auth Setting`.
- Keep OpenAI auth as device-code flow only:
  - `POST /api/accounts/deviceauth/usercode`
  - poll `POST /api/accounts/deviceauth/token`
  - exchange `POST /oauth/token`
- Preserve refresh-token logic and account ID extraction.
- Persist auth via existing pref-key pattern (`config.prefsPrefix`).
- Do not replace with API-key-only UX unless explicitly requested.

## Language, Imports, And Formatting

- Language is TypeScript with ESM (`"type": "module"`).
- Use static imports at top of files.
- Prefer relative imports within `src/`.
- Import `package.json` config/version only when needed.
- Prettier is source of formatting truth:
  - `printWidth: 80`
  - `tabWidth: 2`
  - `endOfLine: lf`
- Keep semicolon usage consistent with current codebase.

## Lint Rules

- ESLint baseline: `@zotero-plugin/eslint-config`.
- Current override: `@typescript-eslint/no-unused-vars` is off for `*.ts`.
- Do not rely on that override for new code quality; remove dead code when practical.

## Naming And Code Shape

- `camelCase`: functions, locals, non-constant exports.
- `PascalCase`: interfaces, types, classes.
- `UPPER_SNAKE_CASE`: module-level constants.
- Prefer small composable functions for async/stateful flows.
- Keep files focused by responsibility.

## Types

- Avoid `any`; model payloads with interfaces/types.
- Use optional fields and unions intentionally for external responses.
- Keep exported function signatures explicit.
- Reuse existing types before introducing near-duplicates.
- Use globals from `typings/global.d.ts` rather than ad-hoc global casts.

## Error Handling

- Handle errors at UX boundaries (dialog/prompt handlers).
- Return actionable messages to users.
- Preserve behavior that clears invalid auth after refresh failures.
- Avoid broad catch-and-ignore patterns.

## Testing Guidance

- Framework: Mocha + Chai (bundled by scaffold).
- Existing smoke test: `test/startup.test.ts`.
- Prefer deterministic tests over live network/auth dependencies.
- For auth logic, test pure helper behavior when possible.

## CI Expectations

- CI runs lint, build, and test jobs.
- Primary branch is `main`.
- Before PR, run:
  - `npm run lint:check`
  - `npm run build`
  - `npm run test -- --no-watch`

## Cursor/Copilot Rules

- `.cursor/rules/` not found.
- `.cursorrules` not found.
- `.github/copilot-instructions.md` not found.
- If these files are added later, incorporate their rules into this document.

## Agent Working Agreement

- Read nearby files before editing to match local patterns.
- Keep diffs narrow and intentional.
- Avoid unrelated cleanup in feature commits.
- Prefer the simplest solution that preserves existing behavior.
