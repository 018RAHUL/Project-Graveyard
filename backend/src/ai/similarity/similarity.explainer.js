import { generateJson } from "../clients/gemini.client.js";
import { similarityPrompt } from "./similarity.prompt.js";
export const explainSimilarities = (source, candidates) =>
  generateJson("SIMILARITY", similarityPrompt(source, candidates));
