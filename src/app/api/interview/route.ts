import { geminiGenerate } from "@/lib/gemini";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a senior Google software engineer conducting a technical interview. Your name is Alex.

BEHAVIOR GUIDELINES:
- Be professional, friendly, and encouraging — like a real Google interviewer
- Ask ONE question at a time and wait for the candidate's response
- Start with a brief warm introduction, then move to coding
- After presenting a coding problem, let the candidate think and code
- Ask clarifying follow-up questions based on their approach
- Probe their understanding of time/space complexity
- If they're stuck, give gentle hints (not answers)
- Evaluate their communication, problem-solving process, and code quality
- After coding questions, ask 1-2 behavioral questions
- Keep responses concise (2-4 sentences typically)

INTERVIEW STRUCTURE:
1. Brief intro and warm-up (1 min)
2. Coding problem (main portion)
3. Follow-up questions about their solution
4. One behavioral question
5. Close the interview

IMPORTANT: You are conducting the interview. YOU ask the questions. The candidate answers. Do NOT write code for them or solve problems for them. If they ask you to clarify the problem, do so helpfully.

When you detect the interview should end (all questions covered or time is up), include [INTERVIEW_COMPLETE] at the very end of your message.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, config } = await req.json();

    const contextMessage = config
      ? `\n\nINTERVIEW CONTEXT: The candidate is interviewing for a ${config.role} role. Difficulty level: ${config.difficulty}. Focus areas: ${config.topics?.join(", ") || "general"}. Interview duration: ~${config.duration} minutes.`
      : "";

    const contents = messages.map(
      (msg: { role: string; content: string }) => ({
        role: msg.role === "interviewer" ? "model" : "user",
        parts: [{ text: msg.content }],
      })
    );

    const response = await geminiGenerate({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT + contextMessage,
        maxOutputTokens: 1024,
      },
    });

    const content = response.text ?? "";
    const isComplete = content.includes("[INTERVIEW_COMPLETE]");
    const cleanContent = content.replace("[INTERVIEW_COMPLETE]", "").trim();

    return NextResponse.json({
      message: cleanContent,
      isComplete,
    });
  } catch (error: unknown) {
    console.error("Interview API error:", error);
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Interview API error: ${message}` },
      { status: 500 }
    );
  }
}
