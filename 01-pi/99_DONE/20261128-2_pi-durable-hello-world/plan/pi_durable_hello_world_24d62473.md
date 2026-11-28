---
name: Pi Durable hello world
overview: Add a small TypeScript hello world in `01-pi/01_pi-durable-hello-world` that opens an in-memory Pi Durable harness, asks DeepSeek Flash one question, and prints the answer.
todos:
  - id: scaffold
    content: Add package.json, .gitignore, and hello.ts using Pi Durable 1.7.0 and DeepSeek Flash
    status: pending
  - id: readme
    content: Replace the folder Readme with install and run steps
    status: pending
  - id: run
    content: npm install and run the script if DEEPSEEK_API_KEY is set
    status: pending
isProject: false
---

# Pi Durable hello world

The note in [01-pi/01_pi-durable-hello-world/Readme.md](01-pi/01_pi-durable-hello-world/Readme.md) asks for a Pi Durable hello world. This follows the official quick start from `@earendil-works/pi-durable` 1.7.0, with DeepSeek instead of OpenAI.

## What the script does

One file, `hello.ts`, in memory only (`MemoryStorage`). Nothing survives process exit.

1. Register the built-in DeepSeek provider. It reads `DEEPSEEK_API_KEY`.
2. `Harness.open()` on `MemoryStorage` with an empty extension registry.
3. `root()` with `{ provider: "deepseek", modelId: "deepseek-v4-flash" }`.
4. `submit()` the prompt `What is the capital of France?`, `wait()` for the answer, print the assistant text, then `harness.close()`.

```typescript
import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import { createModels } from "@earendil-works/pi-ai/models";
import { deepseekProvider } from "@earendil-works/pi-ai/providers/deepseek";
import { AssistantEntry, createRegistry, Harness, MemoryStorage } from "@earendil-works/pi-durable";

const context = BACKGROUND_CONTEXT;
const models = createModels();
models.setProvider(deepseekProvider());

const harness = await Harness.open(new MemoryStorage(), { models, registry: createRegistry() }, context);
const root = await harness.root(context, {
  agent: { model: { provider: "deepseek", modelId: "deepseek-v4-flash" } },
});
const settled = await (
  await root.submit({ type: "input", content: "What is the capital of France?" }, context)
).wait(context);
if (settled.status === "done" && settled.type === "input") {
  const answer = await root.commit((tx) => tx.entry(AssistantEntry, settled.answer), context);
  console.log(answer?.model?.[0]);
}
await harness.close(context);
```

## Files

- [01-pi/01_pi-durable-hello-world/package.json](01-pi/01_pi-durable-hello-world/package.json) — `"type": "module"`, script `start`, dependencies pinned to `1.7.0`: `@earendil-works/pi-durable`, `@earendil-works/pi-ai`, `@earendil-works/chord`.
- [01-pi/01_pi-durable-hello-world/hello.ts](01-pi/01_pi-durable-hello-world/hello.ts) — the script above. If the submission is not `done`, print the settled result and exit non-zero.
- [01-pi/01_pi-durable-hello-world/Readme.md](01-pi/01_pi-durable-hello-world/Readme.md) — install and run. Requires Node 22+. The key stays in the environment; it is not written into the repo.

```shell
npm install
export DEEPSEEK_API_KEY=...
npm start
```

`npm start` runs `node --experimental-strip-types hello.ts`.

- [01-pi/01_pi-durable-hello-world/.gitignore](01-pi/01_pi-durable-hello-world/.gitignore) — `node_modules/` and `.env`.

## Check

Install dependencies, then run the script when `DEEPSEEK_API_KEY` is already set. Expect an assistant message whose text names Paris. If the key is missing, stop after the provider’s missing-key error and say so.