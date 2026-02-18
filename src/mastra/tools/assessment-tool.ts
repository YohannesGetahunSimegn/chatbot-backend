import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { retrieveAssessments } from "../rag/assessment-index";

export const assessmentTool = createTool({
  id: "get-assessments",
  description:
    "Retrieve family members' assessment results. Use when the user asks about personality, communication style, or assessment data. Requires familyId from request context.",
  inputSchema: z.object({
    query: z.string().describe("What to search for (e.g. 'communication style of John')"),
    familyId: z.string().describe("Family ID - must match authenticated user's family"),
  }),
  outputSchema: z.object({
    chunks: z.array(
      z.object({
        text: z.string(),
        memberName: z.string(),
        assessmentType: z.string(),
      })
    ),
  }),
  execute: async ({ query, familyId }) => {
    const results = await retrieveAssessments(query, familyId, 5);
    const chunks = results.map((r) => ({
      text: (r.metadata?.text as string) ?? "",
      memberName: (r.metadata?.memberName as string) ?? "",
      assessmentType: (r.metadata?.assessmentType as string) ?? "",
    }));
    return { chunks };
  },
});
