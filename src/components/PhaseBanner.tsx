"use client";

import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";

export function PhaseBanner() {
  const { uiState } = useGame();
  const { t } = useLocale();
  const { gameState, currentSpeaker, players } = uiState;

  const phase = gameState?.phase || "setup";
  const winner = gameState?.winner;
  const { icon, isNight } = getPhaseIcon(phase);
  const phaseName = t.phases[phase as keyof typeof t.phases] || phase;

  // Find current speaker info
  const speakerPlayer = currentSpeaker
    ? players.find((p) => p.id === currentSpeaker)
    : null;

  // Count speaking order (for discussion phase)
  const alivePlayers = players.filter((p) => p.isAlive);
  const speakerIndex = speakerPlayer
    ? alivePlayers.findIndex((p) => p.id === speakerPlayer.id) + 1
    : 0;

  // Game Over display
  if (phase === "game_over" && winner) {
    const isWerewolfWin = winner === "werewolf";
    return (
      <div
        className={`h-24 px-8 rounded-2xl flex justify-between items-center border-2 ${
          isWerewolfWin
            ? "bg-gradient-to-r from-[var(--red-error)]/20 to-[var(--red-dark)]/20 border-[var(--red-error)]"
            : "bg-gradient-to-r from-[var(--green-success)]/20 to-[var(--green-dark)]/20 border-[var(--green-success)]"
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl ${
              isWerewolfWin
                ? "bg-[var(--red-tint)] border-2 border-[var(--red-error)]"
                : "bg-[var(--green-tint)] border-2 border-[var(--green-success)]"
            }`}
          >
            {isWerewolfWin ? "🐺" : "🏆"}
          </div>
          <div className="flex flex-col gap-1">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                isWerewolfWin
                  ? "text-[var(--red-error)]"
                  : "text-[var(--green-success)]"
              }`}
            >
              {t.gameOver.title}
            </span>
            <span className="font-display text-[32px] text-[var(--text-primary)]">
              {isWerewolfWin
                ? t.gameOver.werewolvesWin
                : t.gameOver.villagersWin}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-[var(--text-disabled)]">
            {t.game.survivors}
          </span>
          <span className="text-base font-semibold text-[var(--text-primary)]">
            {alivePlayers.length} / {players.length}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-20 px-8 rounded-2xl flex justify-between items-center border ${
        isNight
          ? "bg-gradient-to-b from-[#B388FF15] to-[var(--bg-page)] border-[#B388FF30]"
          : "bg-gradient-to-b from-[#FF5C0015] to-[var(--bg-page)] border-[#FF5C0030]"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-12 h-12 rounded-xl bg-[var(--bg-page)] border-2 flex items-center justify-center text-2xl ${
            isNight
              ? "border-[var(--purple-primary)]"
              : "border-[var(--orange-primary)]"
          }`}
        >
          {icon}
        </div>
        <div className="flex flex-col gap-1">
          <span
            className={`text-xs font-medium ${
              isNight
                ? "text-[var(--purple-primary)]"
                : "text-[var(--orange-primary)]"
            }`}
          >
            {t.game.currentPhase}
          </span>
          <span className="font-display text-[28px] text-[var(--text-primary)]">
            {phaseName}
          </span>
        </div>
      </div>

      {speakerPlayer ? (
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-[var(--text-disabled)]">
            {t.game.nowActive}
          </span>
          <span className="text-base font-semibold text-[var(--text-primary)]">
            {speakerPlayer.name}
            {phase === "discussion" &&
              ` (${speakerIndex}/${alivePlayers.length})`}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-[var(--text-disabled)]">
            {t.game.status}
          </span>
          <span className="text-base font-semibold text-[var(--text-primary)]">
            {uiState.isRunning ? t.game.processing : t.game.waiting}
          </span>
        </div>
      )}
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
