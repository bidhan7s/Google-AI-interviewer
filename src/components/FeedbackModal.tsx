"use client";

import { InterviewFeedback } from "@/lib/types";
import {
  X,
  Star,
  TrendingUp,
  MessageSquare,
  Code,
  Brain,
} from "lucide-react";

interface FeedbackModalProps {
  feedback: InterviewFeedback;
  onClose: () => void;
  onRestart: () => void;
}

function ScoreBar({
  label,
  score,
  icon: Icon,
}: {
  label: string;
  score: number;
  icon: React.ComponentType<{ size: number; className?: string }>;
}) {
  const percentage = (score / 10) * 100;
  const color =
    score >= 7
      ? "bg-[#34a853]"
      : score >= 5
        ? "bg-[#fbbc05]"
        : "bg-[#ea4335]";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-[#5f6368]" />
          <span className="text-sm text-[#202124]">{label}</span>
        </div>
        <span className="text-sm font-semibold text-[#202124]">{score}/10</span>
      </div>
      <div className="w-full h-2 bg-[#e8eaed] rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function FeedbackModal({
  feedback,
  onClose,
  onRestart,
}: FeedbackModalProps) {
  const recommendation = feedback.hiringRecommendation;
  const recStyle =
    recommendation.includes("Strong Hire") || recommendation === "Hire"
      ? "text-[#137333] bg-[#e6f4ea] border-[#34a853]"
      : recommendation.includes("Lean Hire")
        ? "text-[#b06000] bg-[#fef7e0] border-[#fbbc05]"
        : "text-[#c5221f] bg-[#fce8e6] border-[#ea4335]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl border border-[#dadce0] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-[#dadce0]">
          <h2 className="text-xl font-semibold text-[#202124]">
            Interview Scorecard
          </h2>
          <button
            onClick={onClose}
            className="text-[#5f6368] hover:bg-[#f8f9fa] p-1 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium ${recStyle}`}
          >
            <Star size={16} />
            {recommendation}
          </div>
        </div>

        <div className="p-6 space-y-4">
          <h3 className="text-xs font-semibold text-[#5f6368] uppercase tracking-wider mb-3">
            Performance Scores
          </h3>
          <ScoreBar
            label="Overall"
            score={feedback.overallScore}
            icon={TrendingUp}
          />
          <ScoreBar
            label="Communication"
            score={feedback.communicationScore}
            icon={MessageSquare}
          />
          <ScoreBar
            label="Coding"
            score={feedback.codingScore}
            icon={Code}
          />
          <ScoreBar
            label="Problem Solving"
            score={feedback.problemSolvingScore}
            icon={Brain}
          />
        </div>

        <div className="px-6 pb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#e6f4ea] rounded-xl p-4 border border-[#34a853]/20">
            <h3 className="text-sm font-semibold text-[#137333] mb-2">
              Strengths
            </h3>
            <ul className="space-y-1.5">
              {feedback.strengths.map((s, i) => (
                <li key={i} className="text-sm text-[#202124] flex gap-2">
                  <span className="text-[#34a853] shrink-0">+</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[#fef7e0] rounded-xl p-4 border border-[#fbbc05]/20">
            <h3 className="text-sm font-semibold text-[#b06000] mb-2">
              Areas to Improve
            </h3>
            <ul className="space-y-1.5">
              {feedback.improvements.map((s, i) => (
                <li key={i} className="text-sm text-[#202124] flex gap-2">
                  <span className="text-[#fbbc05] shrink-0">-</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="px-6 pb-4">
          <h3 className="text-xs font-semibold text-[#5f6368] uppercase tracking-wider mb-2">
            Detailed Feedback
          </h3>
          <div className="bg-[#f8f9fa] rounded-xl p-4 text-sm text-[#202124] leading-relaxed whitespace-pre-wrap border border-[#dadce0]">
            {feedback.detailedFeedback}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-[#dadce0]">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm text-[#4285f4] hover:bg-[#e8f0fe] font-medium rounded-full transition-colors"
          >
            Close
          </button>
          <button
            onClick={onRestart}
            className="px-6 py-2 text-sm bg-[#4285f4] hover:bg-[#3367d6] text-white rounded-full transition-colors font-medium"
          >
            Start New Interview
          </button>
        </div>
      </div>
    </div>
  );
}
