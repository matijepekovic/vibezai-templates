# App rules

Every VibezAI app follows these rules. They are the project-structure rules of [bulletproof-react](https://github.com/alan2207/bulletproof-react) (MIT licence, Copyright (c) 2024 Alan Alickovic), fitted to this starter. Read them before changing anything. The platform saves whatever you write, then checks every change at the end of your turn: the build, types, lint, tests, these rules, and that dead code, copied code, big files and untyped values did not grow. A change that fails a check stays on its own branch, the app is left as it was, and the errors come back to you to fix. Rules marked (lint) are also checked by `bun run lint`.

## Where each thing goes

```
app/        Wiring only: server entry, browser entry, the two feature lists, the page list, the layout, the home and not-found screens
shared/     Code any feature may use
  (root)    Server helpers: db, feature, fields, json, platform, validation
  client/   Browser helpers: callApi, useLoad, the ClientFeature type
  ui/       Shared React components
  testing/  Test helpers
features/   One folder per feature, holding everything the feature is made of
public/     Static files served as they are: index.html, styles.css, images
```

Code flows one way: `shared/` → `features/` → `app/`.

- `shared/` imports nothing from `features/` or `app/`.
- A feature imports `shared/` and its own files. Features never import each other, not even through their public files. Code two features need moves to `shared/`. When one feature needs another's service, its `index.ts` takes that service as a parameter and `app/features.server.ts` passes it in: `app/` is the one place that knows every feature.
- `app/` imports a feature only through its public files, `index.ts` (server) and `client.ts` (browser), and holds no feature code. A new feature is one line in `app/features.server.ts` and one in `app/features.client.ts`.
- `app/flow.json` is the page list: every screen, and every button that opens another screen, by screen id. Change the list first, then write the code to match. A link takes its path from the feature's `paths.ts`, or from `<name>Screens.path` in `app/`, never from pieces or from a list by position. After each commit the platform names every place the list and the code disagree.
- Anything the user can see or save belongs to a feature: its screens, routes, tables and checks all live in `features/<name>/`.
- `public/` holds no scripts. React screens are compiled by the platform from `app/client.tsx`.
- Tests sit next to the code they test.

### Inside a feature

A feature folder holds only the files it needs. `features/notes` is the finished example with every file, and `create_feature` writes a feature of that shape for any list of fields.

```
index.ts        Server public file: what app/ imports. Exports the feature and its service
client.ts       Browser public file: what app/ imports. Exports the screens list
types.ts        Shapes used by both sides, and the store the logic needs. Types only, no code that runs
labels.ts       The label of each field, in one place, for both sides
paths.ts        Browser: the feature's screen paths
screens/        Browser: one React screen or component per file, plus its tests
api.ts          Browser: calls to the feature's routes, through callApi
schema.ts       Server: the Zod schema a save must match
logic.ts        Server: the rules and operations of the feature
data.ts         Server: table and SQL, the store the logic uses
routes.ts       Server: JSON routes, mounted at /api/<name>
<name>.test.ts  Server tests
```

The server half has three layers, one file each. `routes.ts` takes requests in and sends answers out, and nothing else: it reads the body, calls the logic and picks the status code. `logic.ts` holds the rules and knows nothing about HTTP or the database: it gets its store as a parameter, typed by the store interface in `types.ts`, so it never imports `data.ts`. `data.ts` talks to the database and holds no rules. `routes.ts` and `index.ts` put the layers together: `createNotesService(createNotesStore(db))`.

### A page with no data

A feature that only shows a page has three files: no table, no routes, no server test.

```
features/coaching-programs/
  client.ts                           exports coachingProgramsScreens
  paths.ts                            exports coachingProgramsPaths = { home: "/coaching-programs" }
  screens/CoachingProgramsScreen.tsx  the page
```

`client.ts` exports the screens list, and one line in `app/features.client.ts` adds it to the app. There is no `index.ts` because the feature has no server half, so `app/features.server.ts` does not change. The page at `/` is the starter's `app/shell/HomeScreen.tsx`; a feature's screens live under the feature's own path.

## How files are named

- Feature folders are lowercase, plural and kebab-case: `features/job-quotes`.
- React components are PascalCase `.tsx`. Screens end in `Screen`: `QuoteListScreen.tsx`.
- Every other file is kebab-case `.ts`: `format-date.ts`, `use-quote.ts`. Hooks start with `use`.
- Tests are `<name>.test.ts` or `<name>.test.tsx`.
- Tables and columns are snake_case (`job_quotes`, `created_at`). TypeScript fields are camelCase (`createdAt`). `data.ts` converts between them in one place.
- A feature's exports start with its name: `quotesFeature`, `quotesScreens`, `quotesApi`, `quotesPaths`, `createQuotesService`.

## Server code never goes in the browser (lint)

- Browser files are every `.tsx` file, a feature's `client.ts`, `api.ts`, `paths.ts` and `screens/`, `shared/client/`, and `app/features.client.ts`.
- Browser files never import `data.ts`, `schema.ts`, `logic.ts`, `routes.ts`, a feature's `index.ts`, `shared/db.ts`, `shared/feature.ts`, `shared/fields.ts`, `shared/json.ts`, `shared/validation.ts`, `hono`, `zod` or `cloudflare:*`. They may use `import type`.
- The browser talks to the server only through the feature's `api.ts`, which uses `callApi`. Never call `fetch` with a hard-coded path: previews run under a path prefix that `callApi` handles.
- The server decides what is valid. A rejected save answers 422 with `{ errors }`, and the form shows each message under its field.
- Keys and secrets never go in browser code or in any committed file.

## Sign-in

- Apps have no login. Every visitor can use every screen, unless the person building the app asks for sign-in.
- Sign-in is added only as the platform's sign-in feature. Never write your own accounts, passwords, sessions, cookies or sign-in screens.

## Public files (lint)

- `index.ts` is a feature's public server file and `client.ts` its public browser file. Nothing else in the folder may be imported from outside it.
- `app/features.server.ts` imports a feature as `../features/<name>`, and `app/features.client.ts` as `../features/<name>/client`.
- Inside a feature, files import each other with relative paths.
- Export only what `app/` needs. Everything else stays private to the folder.
- Every export in `index.ts` and `client.ts` has a one-line comment: what it does, what it changes, and who may call it.
- A feature never reads or writes another feature's tables.
- No import cycles between files. If two files need each other, move the shared part to a third.

## Clean code, in our words

### Names
- A name says what the thing is or does: `unpaidInvoices`, not `data`, `list2` or `tmp`.
- Functions are verbs (`createQuote`), true-or-false values read as questions (`isPaid`, `hasItems`), everything else is a noun.
- One word per idea, everywhere. If the user says "customer", the screen, route, table and type all say customer.
- No abbreviations except `id`, `url` and `api`. A one-letter name is fine only in a loop of a few lines.

### Functions
- Under 50 lines (lint), and most under 20. One job each: if describing it needs "and", split it.
- Three parameters at most. Beyond that, pass one object.
- No true/false parameter that switches what a function does. Write two functions.
- Return early on bad input instead of nesting. No more than three levels of indentation inside a function.

### Comments
- Code says how. A comment says why, or states a rule the code cannot show.
- If a block needs a comment to explain what it does, turn it into a function with that name.
- No commented-out code, no TODOs, no notes about what changed. Git keeps the history.

### Layout
- Files under 300 lines (lint). Split by job before they get close.
- A file reads top to bottom: imports, constants, exports, then the private helpers they use.
- One exported component per `.tsx` file. Small private parts may sit below it.
- Numbers and status codes get named constants: `const INVALID = 422`.

### Design
- Each file has one job: `schema.ts` describes a valid save, `data.ts` stores, `logic.ts` decides, `routes.ts` speaks HTTP, `api.ts` calls the server, screens show things.
- `logic.ts` knows nothing about HTTP or the database. `routes.ts` holds no business rules. Screens hold no rules beyond what to show.
- Reuse before writing: `shared/ui/`, the field checks in `shared/fields.ts`, `useLoad`, `Loaded`, `callApi`, and the notes feature's patterns.
- Pass in what a function depends on (`db`, `now`) instead of reaching for globals, so tests can swap it.
- Add an npm package only when the starter cannot do the job, and only a pure JavaScript one.

### Objects and data
- Data shapes are plain types in `types.ts`. Services are plain objects returned by a `create...` function. `App` is the only class.
- Check every input once, at the edge, with the Zod schema in `schema.ts`, built from the checks in `shared/fields.ts`. Past that point, trust the type.
- Expected failures are results, not exceptions: `{ ok: false, errors }` for a rejected save, `undefined` for a missing record. Throw only for bugs.
- No `any` (lint). Use `unknown` and narrow it.
- Never change an argument in place. Return a new value.

### Tests
- Every feature ships server tests (`<name>.test.ts`) and screen tests (`screens/<name>-screens.test.tsx`).
- Test what the user would notice: a save that works, a save that is rejected with a message, a missing record, a screen that shows the data.
- One behaviour per test, named as a sentence: "rejects a quote without a customer".
- Server tests use `createMemoryDatabase()`. Screen tests start with `// @vitest-environment jsdom` and stub `fetch` with `stubApi` from `shared/testing/stub-api.ts`. No network, and pass a fixed `now` instead of the real clock.
- Each test builds its own data and passes on its own.
- A bug fix starts with a test that fails without the fix.
- Tests under `tests/locked/` are written by the platform from the user's request, before the code. Read them and make the code pass them. Nobody edits or deletes them in a change; only a new request replaces them.
- `bun run test`, `bun run typecheck` and `bun run lint` pass before every deploy.

### Warning signs
Stop and fix the design when you see:
- A file close to 300 lines or a function close to 50.
- The same lines in two places.
- An import that reaches inside another feature's folder, or a comment that turns a lint rule off.
- `any`, a type cast that only silences the compiler, `console` calls, or commented-out code.
- A screen that calls `fetch`, runs SQL or makes business decisions.
- A small change that needs edits in many features.
- Names like `data`, `info`, `manager`, `helper` or `utils`.
- A test that is hard to write. The code under it is doing too much.
