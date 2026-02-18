# Family Chatbot Backend (Mastra)

Minimal backend for an assessment-grounded family chatbot. Implements **Memory**, **Evals**, and **RAG** per [Mastra docs](https://mastra.ai/docs).

## Structure

```
src/mastra/
├── agents/family-chat-agent.ts   # Agent with memory, tools, scorers
├── tools/assessment-tool.ts      # RAG retrieval tool
├── rag/assessment-index.ts       # Chunk, embed, query assessments
├── scorers/advice-quality-scorer.ts  # Custom eval
├── scripts/seed-assessments.ts   # Seed sample data
└── index.ts
```

## Memory

- **Message history**: Last 10 messages per thread
- **Working memory**: Persistent user profile (name, preferences) across threads
- **Semantic recall**: Vector search over past messages for relevant context

Storage: libSQL (local `mastra.db`). Same DB for conversations and vectors.

## RAG

1. **Index**: `indexAssessments(familyId, memberId, memberName, assessmentType, results)` chunks and embeds assessment text
2. **Retrieve**: `retrieveAssessments(query, familyId)` returns top-K similar chunks filtered by family
3. **Tool**: `get-assessments` queries the vector store; agent calls it when answering assessment questions

## Evals

- **advice-quality**: Custom scorer that checks if advice is grounded in assessment data (not generic)
- Pipeline: `analyze` (LLM) → `generateScore` → `generateReason`
- Live scoring: 50% of agent responses sampled

## Setup

```bash
cp .env.example .env   # Add MISTRAL_API_KEY (free: console.mistral.ai/api-keys/)
npm install
rm -f mastra.db && npm run seed   # Re-seed (embedding dims changed)
npm run dev            # Mastra Studio
```

Uses **Mistral AI** (mistral-small-latest + mistral-embed).


## Usage

```ts
const agent = mastra.getAgent("familyChatAgent");
const res = await agent.generate(
  "Context: familyId is family-1. How should I communicate with John?",
  { memory: { thread: "conv-1", resource: "user-1" } }
);
```

In production, inject `familyId` from JWT into the message or request context.
# chatbot-backend
