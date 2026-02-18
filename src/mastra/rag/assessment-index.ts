import { embedMany } from "ai";
import { MDocument } from "@mastra/rag";
import { ModelRouterEmbeddingModel } from "@mastra/core/llm";
import { LibSQLVector } from "@mastra/libsql";
import { DB_PATH } from "../config";

const INDEX_NAME = "assessments";
const EMBEDDING_DIM = 1024;

export const assessmentVector = new LibSQLVector({
  id: "assessment-vector",
  url: DB_PATH,
});

const embedder = new ModelRouterEmbeddingModel("mistral/mistral-embed");

export async function ensureIndex() {
  try {
    await assessmentVector.createIndex({
      indexName: INDEX_NAME,
      dimension: EMBEDDING_DIM,
    });
  } catch {}
}

export async function indexAssessments(
  familyId: string,
  memberId: string,
  memberName: string,
  assessmentType: string,
  results: string
) {
  const doc = MDocument.fromText(results);
  const chunks = await doc.chunk({
    strategy: "recursive",
    maxSize: 512,
    overlap: 50,
  });

  const { embeddings } = await embedMany({
    model: embedder,
    values: chunks.map((c) => c.text),
  });

  await assessmentVector.upsert({
    indexName: INDEX_NAME,
    vectors: embeddings,
    metadata: chunks.map((chunk) => ({
      text: chunk.text,
      familyId,
      memberId,
      memberName,
      assessmentType,
    })),
  });
}

export async function retrieveAssessments(
  query: string,
  familyId: string,
  topK = 5
) {
  const { embeddings } = await embedMany({
    model: embedder,
    values: [query],
  });

  const results = await assessmentVector.query({
    indexName: INDEX_NAME,
    queryVector: embeddings[0],
    topK,
    filter: { familyId },
  });

  return results;
}
