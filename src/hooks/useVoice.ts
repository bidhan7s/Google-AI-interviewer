"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface UseVoiceOptions {
  onTranscript?: (text: string) => void;
  onSpeechEnd?: (fullText: string) => void;
  lang?: string;
  rate?: number;
  pitch?: number;
}

interface UseVoiceReturn {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  micError: string | null;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => Promise<void>;
  stopSpeaking: () => void;
  isSupported: boolean;
}

function getMicErrorMessage(error: string): string | null {
  switch (error) {
    case "network":
      return "Mic needs a network connection. Try reloading or using Chrome.";
    case "not-allowed":
      return "Microphone access denied. Allow mic permission in your browser.";
    case "service-not-allowed":
      return "Speech service not available. Try using Chrome.";
    case "aborted":
      return null;
    case "no-speech":
      return null;
    default:
      return `Mic error: ${error}`;
  }
}

export function useVoice(options: UseVoiceOptions = {}): UseVoiceReturn {
  const {
    onTranscript,
    onSpeechEnd,
    lang = "en-US",
    rate = 1.0,
    pitch = 1.0,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const fullTranscriptRef = useRef("");

  useEffect(() => {
    const hasSpeechRecognition =
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
    const hasSpeechSynthesis =
      typeof window !== "undefined" && "speechSynthesis" in window;

    setIsSupported(hasSpeechRecognition && hasSpeechSynthesis);

    if (hasSpeechSynthesis) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setMicError(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    fullTranscriptRef.current = "";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      const currentTranscript = final + interim;
      fullTranscriptRef.current = final;
      setTranscript(currentTranscript);
      onTranscript?.(currentTranscript);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (fullTranscriptRef.current) {
        onSpeechEnd?.(fullTranscriptRef.current);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setIsListening(false);
      const msg = getMicErrorMessage(event.error);
      if (msg) {
        setMicError(msg);
      }
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
      setTranscript("");
    } catch (err) {
      setIsListening(false);
      setMicError(
        err instanceof Error ? err.message : "Failed to start microphone"
      );
    }
  }, [lang, onTranscript, onSpeechEnd]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const speak = useCallback(
    (text: string): Promise<void> => {
      return new Promise((resolve) => {
        if (!synthRef.current) {
          resolve();
          return;
        }

        synthRef.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;
        utterance.pitch = pitch;

        const voices = synthRef.current.getVoices();
        const preferredVoice = voices.find(
          (v) =>
            v.name.includes("Google") ||
            v.name.includes("Samantha") ||
            v.name.includes("Alex")
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          resolve();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          resolve();
        };

        synthRef.current.speak(utterance);
      });
    },
    [lang, rate, pitch]
  );

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    micError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported,
  };
}
