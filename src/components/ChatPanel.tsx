"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/lib/types";
import { Bot, User, Loader2 } from "lucide-react";

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
}

export default function ChatPanel({ messages, isLoading }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-[#dadce0] bg-white">
        <h3 className="text-sm font-medium text-[#202124]">
          Interview Transcript
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8f9fa]">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-[#80868b] text-sm">
            Interview transcript will appear here...
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === "system" ? "justify-center" : ""}`}
          >
            {msg.role !== "system" && (
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
                  msg.role === "interviewer"
                    ? "bg-[#4285f4]"
                    : "bg-[#34a853]"
                }`}
              >
                {msg.role === "interviewer" ? (
                  <Bot size={16} className="text-white" />
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
            )}
            <div
              className={`flex-1 ${msg.role === "system" ? "text-center" : ""}`}
            >
              {msg.role !== "system" && (
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs font-medium ${
                      msg.role === "interviewer"
                        ? "text-[#4285f4]"
                        : "text-[#34a853]"
                    }`}
                  >
                    {msg.role === "interviewer" ? "Alex (Interviewer)" : "You"}
                  </span>
                  <span className="text-xs text-[#80868b]">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              )}
              <div
                className={`text-sm leading-relaxed ${
                  msg.role === "system"
                    ? "text-[#80868b] italic text-xs bg-[#e8eaed] rounded-full px-4 py-1 inline-block"
                    : msg.role === "interviewer"
                      ? "text-[#202124] bg-white rounded-2xl rounded-tl-md p-3 shadow-sm border border-[#dadce0]"
                      : "text-[#202124] bg-[#e8f0fe] rounded-2xl rounded-tl-md p-3"
                }`}
              >
                {msg.content.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < msg.content.split("\n").length - 1 && <br />}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#4285f4] shrink-0">
              <Bot size={16} className="text-white" />
            </div>
            <div className="flex items-center gap-2 bg-white rounded-2xl p-3 shadow-sm border border-[#dadce0]">
              <Loader2 size={16} className="animate-spin text-[#4285f4]" />
              <span className="text-sm text-[#5f6368]">Thinking...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
