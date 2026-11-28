---
name: Pi Durable SQLite
overview: Add a TypeScript example in `01-pi/01_pi-durable_with-sqlite` that runs the same DeepSeek hello world as the in-memory example, but stores the conversation in a SQLite file so a second process resumes it.
todos:
  - id: scaffold
    content: Add package.json, tsconfig, .gitignore, .env.example, and hello.ts using openNodeSqliteStorage and DeepSeek Flash
    status: pending
  - id: readme
    content: Replace the folder Readme with install, compile, and two-run resume steps
    status: pending
  - id: run
    content: npm install, compile, and run both prompts if DEEPSEEK_API_KEY is set
    status: pending
isProject: false
---

# Pi Durable SQLite example

The note in [01-pi/01_pi-durable_with-sqlite/Readme.md](01-pi/01_pi-durable_with-sqlite/Readme.md) asks for a Pi Durable example that persists with SQLite. This copies the working hello world in [01-pi/99_DONE/20261128-2_pi-durable-hello-world/hello.ts](01-pi/99_DONE/20261128-2_pi-durable-hello-world/hello.ts) and swaps `MemoryStorage` for the Node SQLite opener from `@earendil-works/pi-durable` 1.7.0.

## What the script does

One file, `hello.ts`. Storage is `./session.sqlite` (WAL files next to it). The prompt is `process.argv[2]`, defaulting to `What is the capital of France?`.

1. Register the built-in DeepSeek provider. It reads `DEEPSEEK_API_KEY`.
2. `openNodeSqliteStorage("./session.sqlite")`, then `Harness.open` with an empty extension registry.
3. `root()` with `{ provider: "deepseek", modelId: "deepseek-flash" }`. The first run creates the root conversation; a later run returns the same one.
4. Print the conversation id, `submit()` the prompt, `wait()`, print the assistant text, then `harness.close()`.

```typescript
import { openNodeSqliteStorage } from "@earendil-works/pi-durable/storage/sqlite/node";

const storage = await openNodeSqliteStorage("./session.sqlite");
const harness = await Harness.open(storage, { models, registry: createRegistry() }, context);
const root = await harness.root(context, {
  agent: { model: { provider: "deepseek", modelId: "deepseek-flash" } },
});
```

A second process with a follow-up prompt sees the stored transcript, so the model can answer from the first turn. Example follow-up: `And what country is that the capital of?`

## Files

- [01-pi/01_pi-durable_with-sqlite/package.json](01-pi/01_pi-durable_with-sqlite/package.json) — `"type": "module"`, dependencies `@earendil-works/pi-durable`, `@earendil-works/pi-ai`, `@earendil-works/chord` at `^1.7.0`, `typescript` as a dev dependency.
- [01-pi/01_pi-durable_with-sqlite/tsconfig.json](01-pi/01_pi-durable_with-sqlite/tsconfig.json) — same `nodenext` config as the hello world (`outDir: ./dist`).
- [01-pi/01_pi-durable_with-sqlite/hello.ts](01-pi/01_pi-durable_with-sqlite/hello.ts) — the script above. If the submission is not `done`, print the settled result and exit non-zero.
- [01-pi/01_pi-durable_with-sqlite/.env.example](01-pi/01_pi-durable_with-sqlite/.env.example) — `DEEPSEEK_API_KEY=`. The key stays in `.env`; it is not written into the repo.
- [01-pi/01_pi-durable_with-sqlite/.gitignore](01-pi/01_pi-durable_with-sqlite/.gitignore) — `node_modules/`, `dist/`, `.env`, and `*.sqlite*`.
- [01-pi/01_pi-durable_with-sqlite/Readme.md](01-pi/01_pi-durable_with-sqlite/Readme.md) — install, compile, and the two-run resume. Requires Node 22+.

```shell
npm install
npx tsc --init   # only if tsconfig is not already present; the plan writes it
npx tsc
node --env-file=.env ./dist/hello.js
node --env-file=.env ./dist/hello.js "And what country is that the capital of?"
```

The second command reuses `session.sqlite`. Both runs print the same conversation id.

## Check

Install, compile, and run the first prompt when `DEEPSEEK_API_KEY` is set. Expect an assistant message that names Paris and a `session.sqlite` file. Run the follow-up and expect an answer that uses the stored first turn (France). If the key is missing, stop after the provider’s missing-key error and say so.
