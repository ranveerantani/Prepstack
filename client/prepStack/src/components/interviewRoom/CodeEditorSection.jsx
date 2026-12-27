import React from "react";
import { Editor } from "@monaco-editor/react";
import LanguageSelector from "../LanguageSelector";
import { FaPlay, FaTerminal } from "react-icons/fa";

const CodeEditorSection = ({
  selectedLanguage,
  setSelectedLanguage,
  code,
  handleCodeChange,
  output,
  handleRunCode,
  isExecuting,
}) => {
  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex justify-between items-center px-5 py-2.5 border-b border-[#f5f0e8]/[0.07] bg-[#1d1c19]">
        <div className="flex items-center gap-3">
          <LanguageSelector
            selectedLanguage={selectedLanguage}
            onLanguageChange={setSelectedLanguage}
          />
        </div>
        <button
          type="button"
          onClick={handleRunCode}
          disabled={isExecuting}
          className="px-5 py-2 bg-[#34a876]/15 text-[#52c894] hover:bg-[#34a876]/25 hover:text-[#6fd9a9] rounded-lg flex items-center gap-2 text-[13px] font-bold tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-[#34a876]/30 active:scale-[0.97] cursor-pointer"
        >
          {isExecuting ? (
            <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
          ) : (
            <FaPlay className="text-[10px]" />
          )}
          {isExecuting ? "Running…" : "Run Code"}
        </button>
      </div>

      <div className="flex-1 relative w-full">
        <Editor
          key={selectedLanguage}
          language={selectedLanguage}
          theme="vs-dark"
          value={code}
          onChange={handleCodeChange}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            padding: { top: 16 },
            scrollBeyondLastLine: false,
          }}
          loading={<div className="text-[#888278] p-4 text-sm">Loading editor…</div>}
        />
      </div>

      <div className="h-[220px] border-t border-[#f5f0e8]/[0.07] bg-[#141413] flex flex-col shrink-0">
        <div className="px-4 py-2 bg-[#1d1c19] border-b border-[#f5f0e8]/[0.06] flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d95862]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#df9a32]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34a876]/75" />
          </span>
          <FaTerminal className="text-[#888278] text-[10px] ml-1" />
          <span className="text-[11px] font-bold text-[#888278] uppercase tracking-wider">
            Output
          </span>
        </div>
        <div
          className="flex-1 p-4 text-[13px] text-[#d4cfc6] overflow-y-auto whitespace-pre-wrap leading-relaxed"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {output ? (
            <span>
              <span className="text-[#52c894] mr-2 select-none">$</span>
              {output}
            </span>
          ) : (
            <span className="text-[#888278]">Waiting for code execution…</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodeEditorSection;
