
export const similarityPrompt = (source, candidates) => `
You are a senior software architect specializing in software project
analysis, code reuse, and technical compatibility.

Your task is to compare one source project with multiple candidate
projects and identify genuine opportunities for reuse or continuation.

Return ONLY a valid JSON array. Do not include markdown or extra text.

For EACH candidate, return this exact structure:

{
  "projectId": "exact candidate projectId",
  "explanation": "A detailed explanation of approximately 100-140 words. Explain the actual purpose and problem overlap, shared functionality, technical similarities, architectural compatibility, practical reuse opportunities, and important limitations. Use only supplied evidence.",
  "overlaps": [
    "Specific shared functionality or technical capability"
  ],
  "differences": [
    "Specific differences in purpose, features, architecture, or technology"
  ],
  "reusableComponents": [
    "Name of a potentially reusable component and explain why it could be reused"
  ],
  "evidence": [
    "Specific facts taken directly from the supplied project data"
  ]
}

COMPARISON RULES:

1. Preserve every candidate's exact projectId.
2. Return exactly one result for every supplied candidate.
3. Never invent features, technologies, architecture, or project details.
4. Compare actual functionality and purpose, not just matching keywords.
5. Keep functional similarity separate from technology similarity.
6. Explain how each suggested reusable component could help the source project.
7. Identify technical incompatibilities and missing information.
8. Do not claim two projects are identical just because they use the same technology.
9. Do not exaggerate similarities to make a candidate appear useful.
10. If there is little meaningful overlap, clearly explain that.
11. Treat project status as context:
    - completed: may contain reusable components, but is not a continuation candidate.
    - paused, abandoned, on_hold: may have revival or continuation potential.
    - planned, in_progress: may offer reusable work or ideas.
12. Evidence must be traceable to the supplied data.
13. Do not use generic explanations. Every candidate must have its own
    specific comparison.

SOURCE PROJECT DNA:
${JSON.stringify(source)}

CANDIDATE PROJECTS:
${JSON.stringify(candidates)}
`;
