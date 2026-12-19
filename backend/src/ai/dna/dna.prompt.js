
export const dnaPrompt = (repo) => `
You are a software project analyst.

Analyze ONLY the accessible GitHub repository metadata,
README content, and file excerpts provided below.

Return ONLY valid JSON. Do not include markdown,
code fences, or explanations outside the JSON.

Use exactly this structure:

{
  "purpose": "",
  "problem": "",
  "languages": [],
  "frameworks": [],
  "technologies": [],
  "architecture": "",
  "features": [],
  "dependencies": [],
  "integrations": [],
  "database": "",
  "developmentStatus": "",
  "challenges": [],
  "improvements": [],
  "reusableComponents": [],
  "evidence": [
    {
      "path": "",
      "confidence": "verified",
      "note": ""
    }
  ]
}

Rules:
1. Never invent repository features or technologies.
2. Use verified only when supported by provided evidence.
3. Use inferred for reasonable conclusions.
4. Use unavailable when information cannot be determined.
5. Keep arrays as arrays of strings.
6. If information is missing, use empty strings or empty arrays.
7. Identify reusable components only when supported by evidence.
8. Do not claim to inspect files that were not provided.
9. Keep descriptions concise and technically accurate.

Repository data:
${JSON.stringify(repo).slice(0, 45000)}
`;
