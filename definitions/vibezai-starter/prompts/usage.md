# Usage

## Rules

`RULES.md` at the project root is the rule book: where files go, how they are named, how server and browser code stay apart, how features use each other, and the clean-code rules. Read it before changing anything and follow it on every change. `features/notes` is the finished example; copy its shape for every new feature.

## Adding a feature

A feature that stores records is made with the `create_feature` tool, not by hand. Give it the plural name, the singular name and the fields (name, type, required). It writes `features/<name>/` from fixed templates and adds the feature to both lists in `app/`. `features/notes` is exactly what the tool writes for a title and a body.

- Field types: `text`, `longText`, `number`, `date`, `email`, `yesNo`.
- The first field names each record in lists and headings. It must be a required `text` field.
- Each field's label is made from its name (`creditLimit` becomes "Credit limit") and lives in the feature's `labels.ts`.
- Edit the written files afterwards only for behaviour the fields cannot describe.

A feature that stores nothing, or does not fit that shape, is written by hand:

1. Create `features/<name>/` with the same files as `features/notes/`.
2. Export a `ServerFeature` from `index.ts` and add it to `app/features.server.ts`. That creates its tables and mounts its routes at `/api/<name>`.
3. Export a `ClientFeature` from `client.ts` and add it to `app/features.client.ts`. That adds its screens and its navigation link.

## Screens

- Screens are React components. The platform compiles `app/client.tsx` and everything it imports into `/app/client.js`. There is no build step to run and no JSX setup to change.
- Use `Link` and `useNavigate` from `react-router` for navigation, with root-relative paths such as `/notes/3`.
- Load data with `useLoad` and show it with `Loaded`. Call the server only through the feature's `api.ts`, which uses `callApi` from `shared/client/http.ts`. Never call `fetch` with a hard-coded path: previews run under a path prefix that `callApi` handles.
- Build screens from the components in `shared/ui/` before writing new markup: `FormFields` shows a form's inputs from a list of fields, and `DetailList` shows a record's values. Add new shared components there.
- Checks run on the server. A failed save answers 422 with `{ errors }`, and the form shows each message under its field.

## Sign-in

- Every app has sign-in, built on Better Auth and kept in `auth/`. The first person to sign up owns the app, and after that sign-up is closed.
- `requireUser` runs before every feature route. A route reads the user with `c.get("user")`; a screen reads it with `useSignedIn()` from `auth/client`.
- To let more people join, set `ANYONE_CAN_SIGN_UP` in `auth/settings.ts` to `true`, and store the user's id on every record so each person sees only their own.
- Never write password, session or cookie code. Change sign-in only in `auth/server/accounts.ts`.

## Data

- Storage is the app's own SQLite database, passed in as `db` (`shared/db.ts`). Run one statement per `db.exec` call.
- `migrate` runs on every start. Use `CREATE TABLE IF NOT EXISTS`.
- Check input with a Zod schema in `data.ts`, built from the checks in `shared/fields.ts` (`requiredText`, `optionalNumber`, `yesNo` and the rest). Do not declare databases, KV, R2 or Durable Objects in `wrangler.jsonc`.

## Workers AI

- A feature's `routes(db, platform)` receives `platform.ai` (`shared/platform.ts`) when the platform switches AI on for the app. Call only `platform.ai.run`, and answer with a clear `{ error }` when `platform.ai` is missing or the call fails.

## Badge

- `app/client.tsx` shows the "Made with" badge on every screen. Its text and link live in `app/made-with.ts`. Keep it.

## Tests

- Server tests use `createMemoryDatabase()` from `shared/testing/memory-db.ts`. Test the logic directly and the routes with `routes.request(path)`. A test that calls the whole server signs up first with `signUp(server)` from `shared/testing/sign-up.ts` and sends the cookie it returns.
- Screen tests start with `// @vitest-environment jsdom`, stub `fetch` with `stubApi` from `shared/testing/stub-api.ts`, and render the feature's screens in a memory router.
- `bun run test`, `bun run typecheck` and `bun run lint` must pass.

## Do not change

- `RULES.md`, `wrangler.jsonc`, the `tsconfig.*.json` files, `vitest.config.ts`, `eslint.config.js`, `app/index.ts`, `public/index.html`, `shared/db.ts`, `shared/client/http.ts`, `app/made-with.ts`, everything in `shared/testing/`, `auth/server/sqlite-dialect.ts`, `auth/server/secret.ts`
- The versions of `better-auth`, `kysely` and `zod` in `package.json`. The platform installs one version of each package, and sign-in needs these.
- Dependencies: only pure JavaScript packages. Nothing that needs a build step, install script or binary file.
