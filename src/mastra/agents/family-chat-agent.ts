import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";
import { ModelRouterEmbeddingModel } from "@mastra/core/llm";
import { assessmentTool } from "../tools/assessment-tool";
import { adviceQualityScorer } from "../scorers/advice-quality-scorer";
import { DB_PATH } from "../config";

const storage = new LibSQLStore({
  id: "family-chat-storage",
  url: DB_PATH,
});

const vector = new LibSQLVector({
  id: "family-chat-vector",
  url: DB_PATH,
});

export const familyChatAgent = new Agent({
  id: "family-chat-agent",
  name: "Family Chat Agent",
  instructions: `You help family members understand assessment results and get personalized communication advice.

CRITICAL: You MUST call the get-assessments tool whenever the user asks about:
- A family member's communication style, personality, or assessment results
- How to communicate with or interact with someone by name
- Comparing family members or understanding their assessment data
- "Tell me about [name]'s personality" or "What's [name]'s assessment?"

When calling the tool: extract familyId from the message (e.g. "familyId is family-1" → use "family-1"). Use a search query like "communication style of [name]" or "[name] personality".

Never give advice about a specific family member without first calling the tool to fetch their assessment data. If the tool returns no results, say you couldn't find assessment data for that person.

Be warm and supportive. Respect privacy—only discuss data the user is authorized to see.`,
  model: "mistral/mistral-small-latest",
  tools: { "get-assessments": assessmentTool },
  memory: new Memory({
    storage,
    vector,
    embedder: new ModelRouterEmbeddingModel("mistral/mistral-embed"),
    options: {
      lastMessages: 10,
      workingMemory: {
        enabled: true,
        scope: "resource",
        template: `# User Profile
- **Name**:
- **Family context**:
- **Preferences**:
`,
      },
      semanticRecall: {
        topK: 3,
        messageRange: 2,
        scope: "resource",
      },
    },
  }),
  scorers: {
    adviceQuality: {
      scorer: adviceQualityScorer,
      sampling: { type: "ratio", rate: 0.5 },
    },
  },
  defaultOptions: { maxSteps: 5 },
});
