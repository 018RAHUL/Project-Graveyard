import { getGemini } from "../../config/gemini.js";

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

const isRetryableError = error => {
  const status = error.status || error.statusCode;

  return (
    [429, 500, 502, 503, 504].includes(Number(status)) ||
    /429|500|502|503|504/.test(error.message || "")
  );
};

export async function generateJson(task, prompt) {
  const model = getGemini(task);

  const maxAttempts = 3;
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await model.generateContent(prompt);

      const raw = result.response
        .text()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

      return JSON.parse(raw);

    } catch (error) {
      lastError = error;

      if (!isRetryableError(error) || attempt === maxAttempts) {
        throw error;
      }

      const delay = 1500 * Math.pow(2, attempt - 1);

      console.warn(
        `Gemini ${task} request failed. Retrying ${attempt}/${maxAttempts - 1} in ${delay}ms...`
      );

      await sleep(delay);
    }
  }

  throw lastError;
}
