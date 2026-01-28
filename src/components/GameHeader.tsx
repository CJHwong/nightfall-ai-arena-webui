"use client";

import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { RotateCcw, Square } from "lucide-react";

export function GameHeader() {
  const { uiState, resetGame, stopGame, isRunning } = useGame();
  const { t } = useLocale();
  const { gameState, players, elapsedTime } = uiState;

  const aliveCount = players.filter((p) => p.isAlive).length;
  const totalCount = players.length;
  const phase = gameState?.phase || "setup";
  const winner = gameState?.winner;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const phaseName = t.phases[phase as keyof typeof t.phases] || phase;
  const { icon, isNight } = getPhaseIcon(phase);

  // Game over state
  if (phase === "game_over" && winner) {
    const isWerewolfWin = winner === "werewolf";
    return (
      <div
        className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
          isWerewolfWin
            ? "bg-gradient-to-r from-[var(--red-error)]/20 to-transparent border-[var(--red-error)]/50"
            : "bg-gradient-to-r from-[var(--green-success)]/20 to-transparent border-[var(--green-success)]/50"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{isWerewolfWin ? "🐺" : "🏆"}</span>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-sm font-semibold ${
                isWerewolfWin
                  ? "text-[var(--red-error)]"
                  : "text-[var(--green-success)]"
              }`}
            >
              {t.gameOver.title}
            </span>
            <span className="text-base font-display text-[var(--text-primary)]">
              {isWerewolfWin
                ? t.gameOver.werewolvesWin
                : t.gameOver.villagersWin}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--text-disabled)]">
            {aliveCount}/{totalCount}
          </span>
          <span className="text-xs font-mono text-[var(--text-disabled)]">
            {formatTime(elapsedTime)}
          </span>
          <button
            onClick={resetGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--orange-primary)] hover:text-[var(--orange-primary)] transition-colors text-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.game.newGame}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {/* Left: Logo + Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)] flex items-center justify-center text-xl shadow-[0_0_15px_#FF5C0050] shrink-0">
          🐺
        </div>
        <h1 className="font-display text-xl text-[var(--text-primary)] whitespace-nowrap">
          {t.appTitle}
        </h1>
      </div>

      {/* Phase Badge */}
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 ${
          isNight ? "bg-[#B388FF20]" : "bg-[#FF5C0015]"
        }`}
      >
        <span className="text-sm">{icon}</span>
        <span
          className={`text-xs font-medium whitespace-nowrap ${
            isNight
              ? "text-[var(--purple-primary)]"
              : "text-[var(--orange-primary)]"
          }`}
        >
          {phaseName}
        </span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Stats */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <span className="text-[10px] text-[var(--text-disabled)]">R</span>
          <span className="text-sm font-mono font-medium text-[var(--orange-primary)]">
            {gameState?.round || 1}
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <span className="text-[var(--green-success)] text-xs">●</span>
          <span className="text-sm font-mono text-[var(--text-primary)]">
            {aliveCount}/{totalCount}
          </span>
        </div>
        <div className="px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <span className="text-sm font-mono text-[var(--text-secondary)]">
            {formatTime(elapsedTime)}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {isRunning && (
          <button
            onClick={stopGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--red-tint)] border border-[var(--red-error)]/50 text-[var(--red-error)] hover:bg-[var(--red-error)] hover:text-white transition-colors text-sm"
          >
            <Square className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.game.stopGame}</span>
          </button>
        )}
        <button
          onClick={resetGame}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--orange-primary)] hover:text-[var(--orange-primary)] transition-colors text-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.game.newGame}</span>
        </button>
      </div>
    </div>
  );
}

function getPhaseIcon(phase: string): { icon: string; isNight: boolean } {
  const phaseInfo: Record<string, { icon: string; isNight: boolean }> = {
    setup: { icon: "⚙️", isNight: false },
    sheriff_election: { icon: "🎖️", isNight: false },
    sheriff_speeches: { icon: "📢", isNight: false },
    sheriff_voting: { icon: "🗳️", isNight: false },
    night_start: { icon: "🌙", isNight: true },
    thief_turn: { icon: "🎭", isNight: true },
    cupid_turn: { icon: "💘", isNight: true },
    couple_reveal: { icon: "💕", isNight: true },
    seer_turn: { icon: "🔮", isNight: true },
    werewolf_turn: { icon: "🐺", isNight: true },
    witch_turn: { icon: "🧙‍♀️", isNight: true },
    night_resolve: { icon: "🌅", isNight: true },
    day_start: { icon: "☀️", isNight: false },
    discussion: { icon: "💬", isNight: false },
    voting: { icon: "🗳️", isNight: false },
    day_resolve: { icon: "⚖️", isNight: false },
    hunter_revenge: { icon: "🏹", isNight: false },
    game_over: { icon: "🏁", isNight: false },
  };

  return phaseInfo[phase] || { icon: "❓", isNight: false };
}
