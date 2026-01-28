"use client";

import { useState } from "react";
import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { GameSetup } from "@/components/GameSetup";
import { EventLog } from "@/components/EventLog";
import { LiveSpeech } from "@/components/LiveSpeech";
import { GameHeader } from "@/components/GameHeader";
import { PlayerRoster } from "@/components/PlayerRoster";
import { AgentMinds } from "@/components/AgentMinds";
import { ChevronLeft, ChevronRight, MessageSquare, Brain } from "lucide-react";

type LeftPanelView = "events" | "speech";

export default function Home() {
  const { isSetup } = useGame();
  const { t } = useLocale();
  const [leftPanelView, setLeftPanelView] = useState<LeftPanelView>("speech");
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  if (isSetup) {
    return <GameSetup />;
  }

  return (
    <main className="h-full w-full flex overflow-hidden">
      {/* Left Panel - Collapsible */}
      <div
        className={`flex flex-col h-full transition-all duration-300 ${
          leftPanelOpen ? "w-[340px]" : "w-0"
        } overflow-hidden shrink-0`}
      >
        {/* Panel Toggle */}
        <div className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <button
            onClick={() => setLeftPanelView("speech")}
            className={`flex-1 py-2.5 px-3 text-xs font-medium transition-colors ${
              leftPanelView === "speech"
                ? "text-[var(--purple-primary)] border-b-2 border-[var(--purple-primary)] bg-[var(--purple-tint)]"
                : "text-[var(--text-disabled)] hover:text-[var(--text-secondary)]"
            }`}
          >
            💬 {t.liveSpeech.title}
          </button>
          <button
            onClick={() => setLeftPanelView("events")}
            className={`flex-1 py-2.5 px-3 text-xs font-medium transition-colors ${
              leftPanelView === "events"
                ? "text-[var(--orange-primary)] border-b-2 border-[var(--orange-primary)] bg-[var(--orange-tint)]"
                : "text-[var(--text-disabled)] hover:text-[var(--text-secondary)]"
            }`}
          >
            📋 {t.eventLog.title}
          </button>
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-hidden">
          {leftPanelView === "speech" ? <LiveSpeech /> : <EventLog />}
        </div>
      </div>

      {/* Left Panel Toggle Button */}
      <button
        onClick={() => setLeftPanelOpen(!leftPanelOpen)}
        className={`h-full w-6 flex items-center justify-center bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0 ${
          !leftPanelOpen ? "border-l" : ""
        }`}
        title={leftPanelOpen ? t.ui.collapsePanel : t.ui.showSpeech}
      >
        {leftPanelOpen ? (
          <ChevronLeft className="w-4 h-4 text-[var(--text-disabled)]" />
        ) : (
          <MessageSquare className="w-3.5 h-3.5 text-[var(--text-disabled)]" />
        )}
      </button>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col p-4 gap-4 min-w-0 overflow-hidden">
        <GameHeader />
        <div className="flex-1 overflow-auto">
          <PlayerRoster />
        </div>
      </div>

      {/* Right Panel Toggle Button */}
      <button
        onClick={() => setRightPanelOpen(!rightPanelOpen)}
        className={`h-full w-6 flex items-center justify-center bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0 ${
          !rightPanelOpen ? "border-r" : ""
        }`}
        title={rightPanelOpen ? t.ui.collapsePanel : t.ui.showAiMinds}
      >
        {rightPanelOpen ? (
          <ChevronRight className="w-4 h-4 text-[var(--text-disabled)]" />
        ) : (
          <Brain className="w-3.5 h-3.5 text-[var(--text-disabled)]" />
        )}
      </button>

      {/* Right Panel - Collapsible */}
      <div
        className={`h-full transition-all duration-300 ${
          rightPanelOpen ? "w-[340px]" : "w-0"
        } overflow-hidden shrink-0`}
      >
        <AgentMinds />
      </div>
    </main>
  );
}
