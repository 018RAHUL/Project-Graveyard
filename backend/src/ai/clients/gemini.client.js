import { getGemini } from "../../config/gemini.js";
export async function generateJson(task, prompt) {
  const model = getGemini(task);
  const result = await model.generateContent(prompt);
  const raw = result.response
    .text()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(raw);
}
