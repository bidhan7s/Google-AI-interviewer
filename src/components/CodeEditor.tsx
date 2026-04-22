"use client";

import { useRef, useState } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { Play, RotateCcw, CheckCircle, Loader2 } from "lucide-react";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  onRun: (code: string) => void;
  onSubmit: (code: string) => void;
  output: string;
  isRunning: boolean;
  language?: string;
}

export default function CodeEditor({
  code,
  onChange,
  onRun,
  onSubmit,
  output,
  isRunning,
  language = "python",
}: CodeEditorProps) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const [activeTab, setActiveTab] = useState<"code" | "output">("code");

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    editor.focus();
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] rounded-xl overflow-hidden border border-[#dadce0] shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#3c3c3c]">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ea4335]" />
            <div className="w-3 h-3 rounded-full bg-[#fbbc05]" />
            <div className="w-3 h-3 rounded-full bg-[#34a853]" />
          </div>
          <span className="text-sm text-[#cccccc] font-mono">solution.py</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onRun(code)}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#34a853] hover:bg-[#2d9249] disabled:opacity-50 text-white rounded-md transition-colors font-medium"
          >
            {isRunning ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Play size={14} />
            )}
            Run
          </button>
          <button
            onClick={() => onSubmit(code)}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-[#4285f4] hover:bg-[#3367d6] disabled:opacity-50 text-white rounded-md transition-colors font-medium"
          >
            <CheckCircle size={14} />
            Submit
          </button>
          <button
            onClick={() => onChange("")}
            className="flex items-center justify-center w-8 h-8 text-[#cccccc] hover:bg-[#3c3c3c] rounded-md transition-colors"
            title="Clear code"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="flex md:hidden border-b border-[#3c3c3c]">
        <button
          onClick={() => setActiveTab("code")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "code"
              ? "text-white border-b-2 border-[#4285f4]"
              : "text-[#808080]"
          }`}
        >
          Code
        </button>
        <button
          onClick={() => setActiveTab("output")}
          className={`flex-1 py-2 text-sm font-medium ${
            activeTab === "output"
              ? "text-white border-b-2 border-[#4285f4]"
              : "text-[#808080]"
          }`}
        >
          Output
        </button>
      </div>

      <div className="flex flex-col flex-1 min-h-0">
        <div
          className={`flex-1 min-h-0 ${activeTab !== "code" ? "hidden md:block" : ""}`}
          style={{ minHeight: "200px" }}
        >
          <Editor
            height="100%"
            defaultLanguage={language}
            theme="vs-dark"
            value={code}
            onChange={(val) => onChange(val || "")}
            onMount={handleEditorMount}
            options={{
              fontSize: 14,
              fontFamily: "'Fira Code', 'Cascadia Code', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              padding: { top: 12 },
              lineNumbers: "on",
              tabSize: 4,
              wordWrap: "on",
              automaticLayout: true,
              suggestOnTriggerCharacters: true,
              quickSuggestions: true,
            }}
          />
        </div>

        <div
          className={`border-t border-[#3c3c3c] bg-[#1a1a1a] ${
            activeTab !== "output" ? "hidden md:block" : ""
          }`}
          style={{ minHeight: "120px", maxHeight: "200px" }}
        >
          <div className="px-3 py-1.5 border-b border-[#3c3c3c] flex items-center gap-2">
            <span className="text-xs font-medium text-[#808080] uppercase tracking-wider">
              Output
            </span>
            {isRunning && (
              <Loader2 size={12} className="animate-spin text-[#4285f4]" />
            )}
          </div>
          <pre className="p-3 text-sm font-mono text-[#34a853] overflow-auto h-full whitespace-pre-wrap">
            {output || "Click 'Run' to execute your code..."}
          </pre>
        </div>
      </div>
    </div>
  );
}
