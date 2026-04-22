"use client";

import { useState, useCallback, useRef } from "react";
import { useInterview } from "@/hooks/useInterview";
import { useVoice } from "@/hooks/useVoice";
import { InterviewConfig, Difficulty } from "@/lib/types";
import CodeEditor from "./CodeEditor";
import ChatPanel from "./ChatPanel";
import VoiceAssistant from "./VoiceAssistant";
import FeedbackModal from "./FeedbackModal";
import {
  Send,
  Loader2,
  Play,
  Square,
  Volume2,
  VolumeX,
  Timer,
  AlertTriangle,
  X,
  ChevronDown,
  Clock,
} from "lucide-react";

function GoogleLogo({ size = "text-3xl" }: { size?: string }) {
  return (
    <span className={`${size} font-bold tracking-tight`}>
      <span className="text-[#4285f4]">G</span>
      <span className="text-[#ea4335]">o</span>
      <span className="text-[#fbbc05]">o</span>
      <span className="text-[#4285f4]">g</span>
      <span className="text-[#34a853]">l</span>
      <span className="text-[#ea4335]">e</span>
    </span>
  );
}

function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div className="flex items-start gap-3 p-4 bg-[#fce8e6] border border-[#f5c6cb] rounded-xl text-[#c5221f] text-sm animate-in">
      <AlertTriangle size={18} className="shrink-0 mt-0.5" />
      <p className="flex-1">{message}</p>
      <button
        onClick={onDismiss}
        className="shrink-0 p-0.5 hover:bg-[#ea4335]/10 rounded"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function InterviewApp() {
  const {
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
  } = useInterview();

  const [textInput, setTextInput] = useState("");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [setupRole, setSetupRole] = useState("Software Engineer (L4)");
  const [setupDifficulty, setSetupDifficulty] = useState<Difficulty>("medium");
  const [setupDuration, setSetupDuration] = useState(30);

  const handleInterviewerMessage = useCallback(
    async (message: string) => {
      if (autoSpeak) {
        await speak(message);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [autoSpeak]
  );

  const voice = useVoice({
    onSpeechEnd: (text) => {
      if (text.trim()) {
        handleSendMessage(text.trim());
      }
    },
  });

  const { speak, isListening, isSpeaking, transcript, micError, isSupported } =
    voice;

  const startTimer = useCallback(() => {
    setElapsedTime(0);
    timerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleStartInterview = async () => {
    const config: InterviewConfig = {
      role: setupRole,
      difficulty: setupDifficulty,
      topics: ["Arrays", "Strings", "Hash Maps", "Trees"],
      duration: setupDuration,
    };

    startTimer();
    const message = await startInterview(config);
    if (message) {
      await handleInterviewerMessage(message);
    } else {
      stopTimer();
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    setTextInput("");
    const { message, isComplete } = await sendResponse(text, state.code);

    if (message) {
      await handleInterviewerMessage(message);
    }

    if (isComplete) {
      handleEndInterview();
    }
  };

  const handleRunCode = async (code: string) => {
    setIsRunning(true);
    setOutput("Running code with Pyodide (Python in browser)...\n");

    try {
      if (!window.pyodide) {
        setOutput("Loading Python runtime...\n");
        window.pyodide = await window.loadPyodide();
      }

      const pyodide = window.pyodide as {
        runPython: (code: string) => string;
      };

      pyodide.runPython(
        "import sys\nfrom io import StringIO\nsys.stdout = StringIO()\nsys.stderr = StringIO()"
      );

      try {
        pyodide.runPython(code);
        const stdout = pyodide.runPython("sys.stdout.getvalue()");
        const stderr = pyodide.runPython("sys.stderr.getvalue()");
        setOutput(stdout + (stderr ? `\nErrors:\n${stderr}` : ""));
      } catch (pyError: unknown) {
        const errorMsg =
          pyError instanceof Error ? pyError.message : String(pyError);
        setOutput(`Error:\n${errorMsg}`);
      }
    } catch {
      setOutput(
        "Note: Python runtime (Pyodide) could not load.\nMake sure you have internet connection.\n\nYour code will be evaluated by the AI interviewer when you submit."
      );
    }

    setIsRunning(false);
  };

  const handleSubmitCode = async (code: string) => {
    setIsRunning(true);
    try {
      const evaluation = await evaluateCode(code);
      const evalOutput = [
        `=== Code Evaluation ===`,
        `Correct: ${evaluation.correct ? "Yes" : "Needs work"}`,
        `Time Complexity: ${evaluation.complexity?.time || "N/A"}`,
        `Space Complexity: ${evaluation.complexity?.space || "N/A"}`,
        `Score: ${evaluation.score}/10`,
        ``,
        `Feedback:`,
        ...(evaluation.feedback || []).map(
          (f: string, i: number) => `  ${i + 1}. ${f}`
        ),
      ].join("\n");
      setOutput(evalOutput);

      await sendResponse(
        `I've submitted my code solution. Here's what I wrote:\n\`\`\`python\n${code}\n\`\`\`\nCan you review it and ask me follow-up questions?`,
        code
      );
    } catch {
      setOutput("Failed to evaluate code. Please try again.");
    }
    setIsRunning(false);
  };

  const handleEndInterview = async () => {
    stopTimer();
    const feedback = await endInterview();
    if (feedback) {
      setShowFeedback(true);
    }
  };

  const handleRestart = () => {
    stopTimer();
    resetInterview();
    setShowFeedback(false);
    setOutput("");
    setTextInput("");
    setElapsedTime(0);
  };

  // ── Setup screen ──
  if (state.stage === "setup") {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <GoogleLogo size="text-4xl" />
            <h2 className="text-xl text-[#202124] font-normal mt-1">
              Interview Simulator
            </h2>
            <p className="text-sm text-[#5f6368] mt-2">
              AI-powered technical interview practice
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#dadce0] p-8 shadow-sm">
            {error && (
              <div className="mb-6">
                <ErrorBanner message={error} onDismiss={clearError} />
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#202124] mb-2">
                  Target Role
                </label>
                <div className="relative">
                  <select
                    value={setupRole}
                    onChange={(e) => setSetupRole(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-[#dadce0] rounded-lg text-[#202124] text-sm focus:ring-2 focus:ring-[#4285f4] focus:border-[#4285f4] appearance-none cursor-pointer"
                  >
                    <option>Software Engineer (L3 - Entry)</option>
                    <option>Software Engineer (L4)</option>
                    <option>Senior Software Engineer (L5)</option>
                    <option>Staff Engineer (L6)</option>
                    <option>Frontend Engineer</option>
                    <option>Backend Engineer</option>
                    <option>Full Stack Engineer</option>
                    <option>ML Engineer</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6368] pointer-events-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#202124] mb-2">
                  Difficulty
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setSetupDifficulty(d)}
                      className={`py-2.5 rounded-full text-sm font-medium capitalize transition-all border ${
                        setupDifficulty === d
                          ? d === "easy"
                            ? "bg-[#e6f4ea] text-[#137333] border-[#34a853]"
                            : d === "medium"
                              ? "bg-[#fef7e0] text-[#b06000] border-[#fbbc05]"
                              : "bg-[#fce8e6] text-[#c5221f] border-[#ea4335]"
                          : "bg-white text-[#5f6368] border-[#dadce0] hover:bg-[#f8f9fa]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-sm font-medium text-[#202124] mb-3">
                  <span>Duration</span>
                  <span className="flex items-center gap-1 text-[#5f6368] font-normal">
                    <Clock size={14} />
                    {setupDuration} min
                  </span>
                </label>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={setupDuration}
                  onChange={(e) => setSetupDuration(Number(e.target.value))}
                  className="w-full accent-[#4285f4] h-1.5"
                />
                <div className="flex justify-between text-xs text-[#80868b] mt-1.5">
                  <span>15 min</span>
                  <span>60 min</span>
                </div>
              </div>

              <button
                onClick={handleStartInterview}
                disabled={isLoading}
                className="w-full py-3 bg-[#4285f4] hover:bg-[#3367d6] disabled:bg-[#dadce0] text-white rounded-full font-medium text-base transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Play size={20} />
                )}
                {isLoading ? "Starting..." : "Start Interview"}
              </button>

              <p className="text-xs text-[#80868b] text-center">
                Supports voice interaction in Chrome. Powered by Claude AI.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main interview screen ──
  return (
    <div className="h-screen flex flex-col bg-[#f8f9fa] text-[#202124] overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-[#dadce0] shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <GoogleLogo size="text-lg" />
          <span className="text-[#5f6368] text-sm font-normal ml-0.5">
            Interview
          </span>
          <div className="h-4 w-px bg-[#dadce0] mx-1" />
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
              state.config.difficulty === "easy"
                ? "bg-[#e6f4ea] text-[#137333]"
                : state.config.difficulty === "medium"
                  ? "bg-[#fef7e0] text-[#b06000]"
                  : "bg-[#fce8e6] text-[#c5221f]"
            }`}
          >
            {state.config.difficulty}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#e8f0fe] text-[#1967d2] font-medium capitalize">
            {state.stage}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm font-mono text-[#5f6368] bg-[#f8f9fa] px-3 py-1.5 rounded-full">
            <Timer size={14} />
            {formatTime(elapsedTime)}
          </div>

          <button
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
              autoSpeak
                ? "bg-[#e8f0fe] text-[#1967d2] border-[#4285f4]/30"
                : "bg-[#f8f9fa] text-[#5f6368] border-[#dadce0]"
            }`}
          >
            {autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
            Voice {autoSpeak ? "On" : "Off"}
          </button>

          <button
            onClick={handleEndInterview}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#ea4335] hover:bg-[#d93025] disabled:bg-[#dadce0] text-white text-sm font-medium rounded-full transition-colors"
          >
            <Square size={14} />
            End
          </button>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="px-4 pt-3">
          <ErrorBanner message={error} onDismiss={clearError} />
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 min-h-0 p-2 gap-2">
        {/* Left panel - Chat */}
        <div className="w-[420px] flex flex-col shrink-0 bg-white rounded-xl border border-[#dadce0] shadow-sm overflow-hidden">
          <div className="flex-1 min-h-0">
            <ChatPanel messages={state.messages} isLoading={isLoading} />
          </div>

          <div className="p-3 border-t border-[#dadce0] bg-[#f8f9fa] space-y-2">
            <VoiceAssistant
              isListening={isListening}
              isSpeaking={isSpeaking}
              transcript={transcript}
              micError={micError}
              onStartListening={voice.startListening}
              onStopListening={voice.stopListening}
              onStopSpeaking={voice.stopSpeaking}
              isSupported={isSupported}
            />

            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(textInput);
                  }
                }}
                placeholder="Type your response..."
                className="flex-1 px-4 py-2.5 bg-white border border-[#dadce0] rounded-full text-[#202124] text-sm placeholder-[#80868b] focus:ring-2 focus:ring-[#4285f4] focus:border-[#4285f4] outline-none"
                disabled={isLoading}
              />
              <button
                onClick={() => handleSendMessage(textInput)}
                disabled={isLoading || !textInput.trim()}
                className="px-3 py-2.5 bg-[#4285f4] hover:bg-[#3367d6] disabled:bg-[#dadce0] text-white rounded-full transition-colors"
              >
                {isLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right panel - Code Editor */}
        <div className="flex-1 min-h-0">
          <CodeEditor
            code={state.code}
            onChange={setCode}
            onRun={handleRunCode}
            onSubmit={handleSubmitCode}
            output={output}
            isRunning={isRunning}
          />
        </div>
      </div>

      {showFeedback && state.feedback && (
        <FeedbackModal
          feedback={state.feedback}
          onClose={() => setShowFeedback(false)}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
