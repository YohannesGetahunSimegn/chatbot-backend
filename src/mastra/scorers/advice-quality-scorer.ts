import { createScorer } from "@mastra/core/evals";
import { z } from "zod";

export const adviceQualityScorer = createScorer({
  id: "advice-quality",
  description: "Checks if communication advice is grounded in assessment data",
  type: "agent",
  judge: {
    model: "mistral/mistral-small-latest",
    instructions:
      "You evaluate whether chatbot advice about family communication is grounded in assessment/personality data rather than generic.",
  },
})
  .analyze({
    description: "Assess if the response uses assessment data",
    outputSchema: z.object({
      groundedInData: z.boolean(),
      referencesAssessments: z.boolean(),
      specificAdvice: z.boolean(),
    }),
    createPrompt: ({ run }) => {
      const input = typeof run.input === "string"
        ? run.input
        : Array.isArray(run.input)
          ? JSON.stringify(run.input)
          : String(run.input);
      return `
Evaluate this chatbot response about family communication:

User input: ${input}
Agent output: ${run.output.text}

Return JSON:
- groundedInData: true if the advice references specific personality/assessment info (DISC, styles, etc.)
- referencesAssessments: true if it mentions assessment results or family member data
- specificAdvice: true if it gives concrete, tailored advice (not generic platitudes)
`;
    },
  })
  .generateScore(({ results }) => {
    const { groundedInData, referencesAssessments, specificAdvice } =
      results.analyzeStepResult;
    const score =
      (Number(groundedInData) + Number(referencesAssessments) + Number(specificAdvice)) / 3;
    return score;
  })
  .generateReason(({ results, score }) => {
    const a = results.analyzeStepResult;
    return `Score ${score.toFixed(2)}: grounded=${a.groundedInData}, referencesAssessments=${a.referencesAssessments}, specificAdvice=${a.specificAdvice}`;
  });
