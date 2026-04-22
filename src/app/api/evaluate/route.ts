import { geminiGenerate } from "@/lib/gemini";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { code, question, language } = await req.json();

    const response = await geminiGenerate({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Question: ${question}\n\nLanguage: ${language || "python"}\n\nCandidate's code:\n\`\`\`\n${code}\n\`\`\`\n\nEvaluate this code.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: `You are a code evaluation expert at Google. Analyze the candidate's code and provide brief, constructive feedback.

Evaluate:
1. Correctness — does the code solve the problem?
2. Efficiency — time and space complexity
3. Code quality — readability, naming, structure
4. Edge cases — are they handled?

Keep feedback concise (3-5 bullet points). Be specific about what's good and what could improve.
You MUST respond with ONLY valid JSON, no markdown fences: { "correct": boolean, "complexity": { "time": "O(...)", "space": "O(...)" }, "feedback": ["point1", "point2", ...], "score": number (1-10) }`,
        maxOutputTokens: 1024,
      },
    });

    const content = response.text ?? "";

    let evaluation;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      evaluation = jsonMatch
        ? JSON.parse(jsonMatch[0])
        : { feedback: [content], score: 5 };
    } catch {
      evaluation = { feedback: [content], score: 5 };
    }

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error("Evaluate API error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate code" },
      { status: 500 }
    );
  }
}
