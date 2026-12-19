
import "dotenv/config";
import mongoose from "mongoose";

import ProjectDNA from "../src/models/ProjectDNA.js";
import Embedding from "../src/models/Embedding.js";
import { createProjectEmbedding } from "../src/ai/embeddings/embedding.service.js";

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected.");

  const dnas = await ProjectDNA.find({ confirmed: true }).lean();

  console.log(`Found ${dnas.length} confirmed DNA records.`);

  let created = 0;
  let failed = 0;

  for (const dna of dnas) {
    try {
      const existing = await Embedding.findOne({
        userId: dna.userId,
        projectId: dna.projectId,
      }).lean();

      if (existing?.dimensions === 768 && existing?.vector?.length === 768) {
        console.log(`Already exists: ${dna.projectId}`);
        continue;
      }

      await createProjectEmbedding(
        dna.userId,
        dna.projectId,
        dna
      );

      created++;
      console.log(`Embedding generated: ${dna.projectId}`);

      // Avoid sending requests too quickly.
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      failed++;
      console.error(`Failed: ${dna.projectId}`, error.message);
    }
  }

  console.log("\nBackfill complete.");
  console.log({ created, failed, total: dnas.length });
}

main()
  .catch(error => {
    console.error("Backfill failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
