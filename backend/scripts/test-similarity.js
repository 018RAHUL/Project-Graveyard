
import "dotenv/config";
import { generateJson } from "../src/ai/clients/gemini.client.js";

async function testSimilarity() {
  console.log("Testing Gemini Similarity API...");

  try {
    const result = await generateJson(
      "SIMILARITY",
      'Return only valid JSON: {"status":"working"}'
    );

    console.log("SUCCESS: Similarity API is working.");
    console.log(result);
  } catch (error) {
    console.log("FAILED: Similarity API test failed.");
    console.log(error.message);
  }
}

testSimilarity();
