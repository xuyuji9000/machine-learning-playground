import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import { createModels } from "@earendil-works/pi-ai/models";
import { deepseekProvider } from "@earendil-works/pi-ai/providers/deepseek";
import { AssistantEntry, createRegistry, Harness, MemoryStorage } from "@earendil-works/pi-durable";
import { openNodeSqliteStorage } from "@earendil-works/pi-durable/storage/sqlite/node";

const context = BACKGROUND_CONTEXT;
const models  = createModels();
models.setProvider(deepseekProvider())

const storage = await openNodeSqliteStorage("./session.sqlite");
const harness = await Harness.open(
    storage, 
    { 
        models, 
        registry: createRegistry() 
    },
    context);

const root = await harness.root(context, {
    agent: {
        model: { 
            provider: "deepseek", 
            modelId: "deepseek-flash" 
        } 
    },
});

const settled = await (
    await root.submit({ type: "input", content: "What is the capital of France?" }, context)
).wait(context);

if (settled.status === "done" && settled.type === "input") {
    const answer = await root.commit((tx) => tx.entry(AssistantEntry, settled.answer), context);
    console.log(answer?.model?.[0]);
} else {
    // console.log(process.env.DEEPSEEK_API_KEY);

    console.error(settled.status, settled.reason, settled.detail);
}

await harness.close(context);
