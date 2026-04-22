"use client";

import { useState, useCallback, useRef } from "react";
import {
  InterviewState,
  InterviewConfig,
  Message,
  InterviewFeedback,
  InterviewStage,
} from "@/lib/types";
import {
  getQuestionsByDifficulty,
  behavioralQuestions,
  QuestionBank,
} from "@/lib/questions";

function formatApiError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes("API_KEY") || msg.includes("API key") || msg.includes("401") || msg.includes("403"))
    return "Invalid or missing API key. Set GOOGLE_API_KEY in your .env.local file. Get a key at aistudio.google.com/apikey";
  if (msg.includes("429") || msg.includes("quota"))
    return "Rate limited or quota exceeded. Please wait a moment and try again.";
  if (msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("high demand"))
    return "Gemini is experiencing high demand. Please try again in a few seconds.";
  return msg;
}

const DEFAULT_CONFIG: InterviewConfig = {
  role: "Software Engineer (L4)",
  difficulty: "medium",
  topics: ["Arrays", "Strings", "Trees", "Dynamic Programming"],
  duration: 30,
};

function createMessage(
  role: Message["role"],
  content: string,
  codeSnapshot?: string
): Message {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    role,
    content,
    timestamp: Date.now(),
    codeSnapshot,
  };
}

export function useInterview() {
  const [state, setState] = useState<InterviewState>({
    stage: "setup",
    config: DEFAULT_CONFIG,
    messages: [],
    currentQuestion: "",
    questionNumber: 0,
    totalQuestions: 3,
    code: "",
    isListening: false,
    isSpeaking: false,
    feedback: null,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedQuestion = useRef<QuestionBank | null>(null);
  const codeSnapshots = useRef<string[]>([]);

  const updateState = useCallback(
    (updates: Partial<InterviewState>) => {
      setState((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const addMessage = useCallback(
    (role: Message["role"], content: string, codeSnapshot?: string) => {
      const msg = createMessage(role, content, codeSnapshot);
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
      }));
      return msg;
    },
    []
  );

  const sendToInterviewer = useCallback(
    async (
      messages: { role: string; content: string }[],
      config: InterviewConfig
    ) => {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, config }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Interview API failed");
      return data;
    },
    []
  );

  const startInterview = useCallback(
    async (config: InterviewConfig) => {
      setIsLoading(true);
      setError(null);
      updateState({ config, stage: "intro", messages: [] });

      const questions = getQuestionsByDifficulty(config.difficulty);
      selectedQuestion.current =
        questions[Math.floor(Math.random() * questions.length)];

      try {
        const { message } = await sendToInterviewer(
          [
            {
              role: "candidate",
              content: `Hi, I'm ready for my interview for the ${config.role} position. Let's begin!`,
            },
          ],
          config
        );

        setState((prev) => ({
          ...prev,
          stage: "intro",
          config,
          messages: [
            createMessage("system", "Interview started. Good luck!"),
            createMessage("interviewer", message),
          ],
          currentQuestion: message,
        }));

        setIsLoading(false);
        return message;
      } catch (err) {
        setIsLoading(false);
        const msg = formatApiError(err);
        setError(msg);
        updateState({ stage: "setup" });
        return null;
      }
    },
    [updateState, sendToInterviewer]
  );

  const sendResponse = useCallback(
    async (candidateMessage: string, currentCode?: string) => {
      setIsLoading(true);

      if (currentCode) {
        codeSnapshots.current.push(currentCode);
      }

      addMessage("candidate", candidateMessage, currentCode);

      const allMessages = [
        ...state.messages.map((m) => ({
          role: m.role === "interviewer" ? "interviewer" : "candidate",
          content: m.content,
        })),
        { role: "candidate", content: candidateMessage },
      ];

      if (
        selectedQuestion.current &&
        state.stage === "intro" &&
        state.messages.length >= 2
      ) {
        allMessages.push({
          role: "candidate",
          content: `[System: Now present the coding problem. Use this question: "${selectedQuestion.current.title}" - ${selectedQuestion.current.description}]`,
        });
      }

      try {
        const { message, isComplete } = await sendToInterviewer(
          allMessages,
          state.config
        );

        let newStage: InterviewStage = state.stage;
        if (state.stage === "intro" && state.messages.length >= 2) {
          newStage = "coding";
        }
        if (isComplete) {
          newStage = "summary";
        }

        addMessage("interviewer", message);

        if (newStage === "coding" && selectedQuestion.current) {
          updateState({
            stage: newStage,
            code: selectedQuestion.current.starterCode,
            currentQuestion: message,
          });
        } else {
          updateState({ stage: newStage, currentQuestion: message });
        }

        setIsLoading(false);
        return { message, isComplete };
      } catch (err) {
        setIsLoading(false);
        setError(formatApiError(err));
        return { message: null, isComplete: false };
      }
    },
    [state.messages, state.stage, state.config, addMessage, updateState, sendToInterviewer]
  );

  const evaluateCode = useCallback(async (code: string) => {
    const res = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        question: selectedQuestion.current?.description || "",
        language: "python",
      }),
    });
    if (!res.ok) throw new Error("Evaluate API failed");
    return res.json();
  }, []);

  const endInterview = useCallback(async () => {
    setIsLoading(true);
    updateState({ stage: "summary" });

    const transcript = state.messages
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n\n");

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          codeSnapshots: codeSnapshots.current.join("\n\n---\n\n"),
          config: state.config,
        }),
      });

      if (!res.ok) throw new Error("Feedback API failed");
      const feedback: InterviewFeedback = await res.json();

      updateState({ feedback, stage: "summary" });
      setIsLoading(false);
      return feedback;
    } catch (err) {
      setIsLoading(false);
      setError(formatApiError(err));
      return null;
    }
  }, [state.messages, state.config, updateState]);

  const setCode = useCallback(
    (code: string) => {
      updateState({ code });
    },
    [updateState]
  );

  const resetInterview = useCallback(() => {
    setState({
      stage: "setup",
      config: DEFAULT_CONFIG,
      messages: [],
      currentQuestion: "",
      questionNumber: 0,
      totalQuestions: 3,
      code: "",
      isListening: false,
      isSpeaking: false,
      feedback: null,
    });
    codeSnapshots.current = [];
    selectedQuestion.current = null;
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    state,
    isLoading,
    error,
    clearError,
    startInterview,
    sendResponse,
    evaluateCode,
    endInterview,
    setCode,
    resetInterview,
    addMessage,
    selectedQuestion: selectedQuestion.current,
    behavioralQuestions,
  };
}
