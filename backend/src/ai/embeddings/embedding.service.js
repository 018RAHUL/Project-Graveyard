import { GoogleGenerativeAI } from "@google/generative-ai";
import Embedding from "../../models/Embedding.js";
const modelName = () =>
  process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004";
export async function createProjectEmbedding(userId, projectId, dna) {
  const key =
    process.env.GEMINI_DNA_API_KEY || process.env.GEMINI_SIMILARITY_API_KEY;
  if (!key) return null;
  const text = JSON.stringify(dna.toObject ? dna.toObject() : dna);
  const genAI = new GoogleGenerativeAI(key),
    model = genAI.getGenerativeModel({ model: modelName() });
  const result = await model.embedContent(text);
  const vector = result.embedding.values;
  return Embedding.findOneAndUpdate(
    { projectId, userId },
    {
      projectId,
      userId,
      model: modelName(),
      dimensions: vector.length,
      vector,
      contentHash: Buffer.from(text).toString("base64").slice(0, 128),
    },
    { upsert: true, new: true },
  );
}
