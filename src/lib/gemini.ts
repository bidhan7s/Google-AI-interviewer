import { GoogleGenAI } from "@google/genai";

export const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY! });

export async function geminiGenerate(
  options: Parameters<typeof ai.models.generateContent>[0],
  retries = 3
): ReturnType<typeof ai.models.generateContent> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await ai.models.generateContent(options);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("overloaded") ||
        msg.includes("high demand") ||
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED");

      if (isRetryable && attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Gemini request failed after retries");
}
