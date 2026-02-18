import { Mastra } from "@mastra/core";
import { LibSQLStore } from "@mastra/libsql";
import { familyChatAgent } from "./agents/family-chat-agent";
import { adviceQualityScorer } from "./scorers/advice-quality-scorer";
import { DB_PATH } from "./config";

export const mastra = new Mastra({
  storage: new LibSQLStore({
    id: "mastra-storage",
    url: DB_PATH,
  }),
  agents: { familyChatAgent },
  scorers: { adviceQuality: adviceQualityScorer },
});
