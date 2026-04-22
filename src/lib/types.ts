export type InterviewStage = "setup" | "intro" | "coding" | "followup" | "behavioral" | "summary";

export type Difficulty = "easy" | "medium" | "hard";

export type MessageRole = "interviewer" | "candidate" | "system";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  codeSnapshot?: string;
}

export interface InterviewConfig {
  role: string;
  difficulty: Difficulty;
  topics: string[];
  duration: number; // minutes
}

export interface CodeExecutionResult {
  output: string;
  error: string | null;
  executionTime: number;
}

export interface InterviewFeedback {
  overallScore: number;
  communicationScore: number;
  codingScore: number;
  problemSolvingScore: number;
  strengths: string[];
  improvements: string[];
  detailedFeedback: string;
  hiringRecommendation: string;
}

export interface InterviewState {
  stage: InterviewStage;
  config: InterviewConfig;
  messages: Message[];
  currentQuestion: string;
  questionNumber: number;
  totalQuestions: number;
  code: string;
  isListening: boolean;
  isSpeaking: boolean;
  feedback: InterviewFeedback | null;
}
