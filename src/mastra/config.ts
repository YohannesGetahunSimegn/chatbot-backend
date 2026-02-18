import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DB_PATH =
  process.env.DATABASE_URL ?? `file:${resolve(__dirname, "../../../mastra.db")}`;
