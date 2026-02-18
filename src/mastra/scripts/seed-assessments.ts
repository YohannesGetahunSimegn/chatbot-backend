import "dotenv/config";
import { ensureIndex, indexAssessments } from "../rag/assessment-index";

async function seed() {
  await ensureIndex();

  await indexAssessments(
    "family-1",
    "member-john",
    "John",
    "DISC",
    "John shows high D (Dominance): direct, results-oriented, decisive. Lower I (Influence): less expressive. Communication style: prefers brief, factual updates. Best approach: be concise, focus on outcomes."
  );

  await indexAssessments(
    "family-1",
    "member-jane",
    "Jane",
    "DISC",
    "Jane shows high I (Influence): warm, collaborative, expressive. Lower C (Conscientiousness): flexible. Communication style: values connection and discussion. Best approach: allow time for dialogue, acknowledge feelings."
  );

  console.log("Seeded sample assessments for family-1");
}

seed().catch(console.error);
