import { createHash } from "crypto";
import Embedding from "../../models/Embedding.js";

const modelName = () =>
  process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

export async function generateEmbeddingVector(text) {
  const key =
    process.env.GEMINI_DNA_API_KEY ||
    process.env.GEMINI_SIMILARITY_API_KEY;

  if (!key) {
    throw new Error("Gemini API key is missing for embedding generation.");
  }

  const model = modelName();

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: {
          parts: [{ text }],
        },
        outputDimensionality: 768,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Gemini embedding request failed."
    );
  }

  const vector = result.embedding?.values;

  if (!vector || vector.length !== 768) {
    throw new Error("Expected a 768-dimensional embedding.");
  }

  return vector;
}

export async function createProjectEmbedding(userId, projectId, dna) {
  if (!dna) {
    throw new Error("Project DNA is missing.");
  }

  const dnaData = dna.toObject ? dna.toObject() : dna;
  const text = JSON.stringify(dnaData);

  const contentHash = createHash("sha256")
    .update(text)
    .digest("hex");

  const vector = await generateEmbeddingVector(text);

  return Embedding.findOneAndUpdate(
    { userId, projectId },
    {
      $set: {
        userId,
        projectId,
        model: modelName(),
        dimensions: vector.length,
        vector,
        contentHash,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );
}