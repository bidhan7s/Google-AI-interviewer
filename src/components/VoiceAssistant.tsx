"use client";

import { Mic, MicOff, Volume2, VolumeX, AlertTriangle } from "lucide-react";

interface VoiceAssistantProps {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  micError: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  isSupported: boolean;
}

export default function VoiceAssistant({
  isListening,
  isSpeaking,
  transcript,
  micError,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  isSupported,
}: VoiceAssistantProps) {
  if (!isSupported) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-[#fef7e0] border border-[#fbbc05]/30 rounded-lg text-[#b06000] text-xs">
        <MicOff size={14} />
        Voice not supported in this browser. Use Chrome for voice features.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {micError && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#fce8e6] border border-[#ea4335]/20 rounded-lg text-[#c5221f] text-xs">
          <AlertTriangle size={14} className="shrink-0" />
          {micError}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={isListening ? onStopListening : onStartListening}
          className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-all ${
            isListening
              ? "bg-[#ea4335] hover:bg-[#d93025] shadow-md"
              : "bg-white border border-[#dadce0] hover:bg-[#f8f9fa]"
          }`}
        >
          {isListening ? (
            <>
              <Mic size={18} className="text-white" />
              <span className="absolute inset-0 rounded-full border-2 border-[#ea4335] animate-ping opacity-30" />
            </>
          ) : (
            <Mic size={18} className="text-[#5f6368]" />
          )}
        </button>

        {isSpeaking && (
          <button
            onClick={onStopSpeaking}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#4285f4] hover:bg-[#3367d6] transition-colors"
          >
            <VolumeX size={16} className="text-white" />
          </button>
        )}

        {isSpeaking && (
          <div className="flex items-center gap-1">
            <Volume2 size={14} className="text-[#4285f4]" />
            <div className="flex gap-0.5">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-[#4285f4] rounded-full animate-pulse"
                  style={{
                    height: `${8 + Math.random() * 12}px`,
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {isListening && transcript && (
          <div className="flex-1 px-3 py-2 bg-white rounded-full border border-[#dadce0] text-xs text-[#5f6368] italic truncate">
            {transcript}
          </div>
        )}

        <span className="text-xs text-[#80868b]">
          {isListening
            ? "Listening..."
            : isSpeaking
              ? "Speaking..."
              : "Click mic to speak"}
        </span>
      </div>
    </div>
  );
}
