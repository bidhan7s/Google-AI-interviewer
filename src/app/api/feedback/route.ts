import { geminiGenerate } from "@/lib/gemini";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { transcript, codeSnapshots, config } = await req.json();

    const response = await geminiGenerate({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Interview for: ${config?.role || "Software Engineer"} (${config?.difficulty || "medium"} difficulty)

FULL INTERVIEW TRANSCRIPT:
${transcript}

CODE SUBMISSIONS:
${codeSnapshots || "No code submitted"}

Please provide the complete interview feedback as JSON.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: `You are a senior Google hiring committee member reviewing an interview transcript. Provide thorough, constructive feedback as if writing a formal interview scorecard.

You MUST respond with ONLY valid JSON (no markdown fences) matching this exact structure:
{
  "overallScore": <number 1-10>,
  "communicationScore": <number 1-10>,
  "codingScore": <number 1-10>,
  "problemSolvingScore": <number 1-10>,
  "strengths": ["strength1", "strength2", ...],
  "improvements": ["improvement1", "improvement2", ...],
  "detailedFeedback": "<2-3 paragraphs of detailed analysis>",
  "hiringRecommendation": "<one of: Strong Hire, Hire, Lean Hire, Lean No Hire, No Hire>"
}

Be honest but constructive. Reference specific moments from the transcript.`,
        maxOutputTokens: 2048,
      },
    });

    const content = response.text ?? "";

    let feedback;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      feedback = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch {
      feedback = {
        overallScore: 5,
        communicationScore: 5,
        codingScore: 5,
        problemSolvingScore: 5,
        strengths: ["Completed the interview"],
        improvements: ["Could not parse detailed feedback"],
        detailedFeedback: content,
        hiringRecommendation: "Lean Hire",
      };
    }

    return NextResponse.json(feedback);
  } catch (error) {
    console.error("Feedback API error:", error);
    return NextResponse.json(
      { error: "Failed to generate feedback" },
      { status: 500 }
    );
  }
}
