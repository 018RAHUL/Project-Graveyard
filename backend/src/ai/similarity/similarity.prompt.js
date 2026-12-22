
export const similarityPrompt = (source, candidates) => `
You are a senior software architect performing a detailed
project reuse and technical similarity assessment.

Compare the source project against every candidate independently.

Return ONLY a valid JSON array.

For EACH candidate return:
{
  "projectId": "exact candidate projectId",
  "explanation": "Write a detailed explanation of at least 120-180 words. Explain the actual purpose overlap, problem overlap, feature similarities, technology similarities, architectural similarities, practical reuse opportunities and important limitations. Use evidence from the supplied data. Never invent details.",
  "overlaps": [
    "Specific shared capability with explanation"
  ],
  "differences": [
    "Specific technical or functional difference"
  ],
  "reusableComponents": [
    "Component and why it may be reusable"
  ],
  "evidence": [
    "Exact information from the supplied project data supporting the comparison"
  ]
}

Rules:
1. Preserve every candidate's exact projectId.
2. Do not invent technologies, features or architecture.
3. Distinguish functional similarity from technology similarity.
4. Explain WHY a component could be reused.
5. Identify missing information instead of assuming it.
6. Treat similarity as a suggestion, not proof of compatibility.
7. Return one result for every candidate.

SOURCE PROJECT DNA:
${JSON.stringify(source)}

CANDIDATE PROJECTS:
${JSON.stringify(candidates)}
`;
