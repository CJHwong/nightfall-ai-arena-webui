"use client";

import { useRef, useEffect } from "react";
import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import type { GameEvent } from "@/lib/game-types";
import { getEventDisplayType, type EventDisplayType } from "@/lib/types";
import type { UITranslations } from "@/lib/i18n";

export function EventLog() {
  const { uiState } = useGame();
  const { t } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new events
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [uiState.events.length]);

  return (
    <aside className="w-full h-full bg-[var(--bg-surface)] flex flex-col border-r border-[var(--border-subtle)]">
      {/* Compact Header */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <p className="text-[var(--text-disabled)] text-sm">
          {uiState.events.length} {t.eventLog.events}{" "}
          {uiState.gameState
            ? `• ${t.game.round} ${uiState.gameState.round}`
            : ""}
        </p>
        {uiState.isRunning && (
          <div className="flex items-center gap-2 px-2.5 py-1 bg-[var(--green-tint)] rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--green-success)] shadow-[0_0_6px_var(--green-glow)] animate-pulse" />
            <span className="text-[var(--green-success)] text-[10px] font-semibold tracking-wide">
              {t.game.live}
            </span>
          </div>
        )}
      </div>

      {/* Event List */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto p-4 flex flex-col gap-3"
      >
        {uiState.events.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[var(--text-disabled)] text-sm">
            {t.eventLog.waiting}
          </div>
        ) : (
          uiState.events.map((event, idx) => {
            // For listen events, find the most recent speaker
            let currentSpeakerName: string | undefined;
            if (event.type === "listen") {
              // Look back to find the most recent discussion event
              for (let i = idx - 1; i >= 0; i--) {
                const prevEvent = uiState.events[i];
                if (
                  prevEvent.type === "discussion" ||
                  prevEvent.type === "sheriff_speech"
                ) {
                  currentSpeakerName = (prevEvent as { speakerName?: string })
                    .speakerName;
                  break;
                }
              }
            }
            return (
              <EventCard
                key={idx}
                event={event}
                t={t}
                currentSpeakerName={currentSpeakerName}
              />
            );
          })
        )}
      </div>
    </aside>
  );
}

function EventCard({
  event,
  t,
  currentSpeakerName,
}: {
  event: GameEvent;
  t: UITranslations;
  currentSpeakerName?: string;
}) {
  const displayType = getEventDisplayType(event);
  const { icon, title, message, speaker } = formatEvent(
    event,
    t,
    currentSpeakerName,
  );

  const colors: Record<
    EventDisplayType,
    { bg: string; border: string; text: string }
  > = {
    phase: {
      bg: "bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)]",
      border: "border-[var(--border-default)]",
      text: "text-[var(--orange-primary)]",
    },
    werewolf: {
      bg: "bg-[var(--red-tint)]",
      border: "border-[#EF444440]",
      text: "text-[var(--red-error)]",
    },
    seer: {
      bg: "bg-[#B388FF20]",
      border: "border-[#B388FF40]",
      text: "text-[var(--purple-primary)]",
    },
    witch: {
      bg: "bg-[#A855F720]",
      border: "border-[#A855F740]",
      text: "text-[var(--purple-role)]",
    },
    hunter: {
      bg: "bg-[#F59E0B20]",
      border: "border-[#F59E0B40]",
      text: "text-[var(--yellow-warning)]",
    },
    discussion: {
      bg: "bg-[var(--green-tint)]",
      border: "border-[var(--border-default)]",
      text: "text-[var(--green-success)]",
    },
    vote: {
      bg: "bg-[var(--orange-tint)]",
      border: "border-[var(--border-default)]",
      text: "text-[var(--orange-primary)]",
    },
    death: {
      bg: "bg-[var(--red-tint)]",
      border: "border-[#EF444440]",
      text: "text-[var(--red-error)]",
    },
    cupid: {
      bg: "bg-[#EC489920]",
      border: "border-[#EC489940]",
      text: "text-[#EC4899]",
    },
    system: {
      bg: "bg-[var(--bg-interactive)]",
      border: "border-[var(--border-default)]",
      text: "text-[var(--text-tertiary)]",
    },
  };

  const color = colors[displayType] || colors.system;

  return (
    <div
      className={`p-4 rounded-xl bg-[var(--bg-elevated)] border ${color.border} flex gap-3.5`}
    >
      <div
        className={`w-10 h-10 rounded-[10px] ${color.bg} flex items-center justify-center text-xl shrink-0`}
      >
        {icon}
      </div>
      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex justify-between items-center">
          <span className={`text-xs font-semibold ${color.text}`}>{title}</span>
          <span className="text-xs text-[var(--text-disabled)]">
            R{event.round}
          </span>
        </div>
        {speaker && (
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {speaker}
          </span>
        )}
        <p
          className={`text-sm text-[var(--text-secondary)] leading-relaxed break-words ${
            speaker ? "italic" : ""
          }`}
        >
          {message}
        </p>
      </div>
    </div>
  );
}

function formatEvent(
  event: GameEvent,
  t: UITranslations,
  currentSpeakerName?: string,
): {
  icon: string;
  title: string;
  message: string;
  speaker?: string;
} {
  const el = t.eventLog;

  switch (event.type) {
    case "game_start":
      return {
        icon: "🎮",
        title: el.gameStarted,
        message: `${event.playerCount} ${el.playersJoined}`,
      };

    case "phase_change":
      const phaseIcons: Record<string, string> = {
        setup: "⚙️",
        night_start: "🌙",
        day_start: "☀️",
        discussion: "💬",
        voting: "🗳️",
        werewolf_turn: "🐺",
        seer_turn: "🔮",
        witch_turn: "🧙‍♀️",
        hunter_revenge: "🏹",
        game_over: "🏁",
        cupid_turn: "💘",
        couple_reveal: "💕",
        thief_turn: "🎭",
        night_resolve: "🌅",
        day_resolve: "⚖️",
        sheriff_election: "🎖️",
        sheriff_speeches: "📢",
        sheriff_voting: "🗳️",
      };
      const toPhase = event.to;
      return {
        icon: phaseIcons[toPhase] || "⏳",
        title: el.phaseChange,
        message: formatPhaseName(toPhase, t),
      };

    case "death":
      return {
        icon: "💀",
        title: el.death,
        message:
          event.description ||
          `${event.playerName} (${formatRoleName(event.roleId, t)}) ${el.wasDeathCause}${formatDeathCause(event.cause, t)}`,
      };

    case "discussion":
      return {
        icon: "💬",
        title: el.discussion,
        message: event.message,
        speaker: event.speakerName,
      };

    case "listen":
      return {
        icon: "👂",
        title: el.listening,
        message: currentSpeakerName
          ? `${event.playerName} ${el.listeningTo} ${currentSpeakerName}`
          : `${event.playerName} ${el.isProcessing}`,
      };

    case "vote":
      return {
        icon: "🗳️",
        title: el.vote,
        message: event.targetName
          ? `${event.voterName} ${el.votesFor} ${event.targetName}`
          : `${event.voterName} ${el.abstains}`,
      };

    case "vote_result":
      return {
        icon: "📊",
        title: el.voteResult,
        message: event.eliminatedName
          ? `${event.eliminatedName} ${el.voteEliminated}`
          : el.voteInconclusive,
      };

    case "seer_result":
      const isWolf = event.isWerewolf || event.faction === "werewolf";
      return {
        icon: "🔮",
        title: el.seerVision,
        message: `${el.investigated} ${event.targetName}: ${isWolf ? el.werewolf : el.villagerFaction}`,
      };

    case "werewolf_kill":
      return {
        icon: "🐺",
        title: el.werewolfAttack,
        message: `${el.werewolvesTarget} ${event.targetName}`,
      };

    case "werewolf_discuss":
      return {
        icon: "🐺",
        title: el.wolfPack,
        message: event.message,
        speaker: event.werewolfName,
      };

    case "witch_action":
      if (event.action === "save") {
        return {
          icon: "🧪",
          title: el.witchSave,
          message: event.targetName
            ? `${el.witchUsesAntidoteOn} ${event.targetName}`
            : el.witchUsesAntidote,
        };
      } else if (event.action === "poison") {
        return {
          icon: "☠️",
          title: el.witchPoison,
          message: `${el.witchUsesPoison} ${event.targetName}`,
        };
      }
      return {
        icon: "🧙‍♀️",
        title: el.witch,
        message: el.witchNoAction,
      };

    case "hunter_revenge":
      const hunterName = event.hunterName || event.playerName || t.roles.hunter;
      return {
        icon: "🏹",
        title: el.hunterRevenge,
        message: event.targetName
          ? `${hunterName} ${el.hunterShoots} ${event.targetName}!`
          : `${hunterName} ${el.hunterNoShoot}`,
      };

    case "night_summary":
      const isPeaceful = event.peacefulNight ?? event.peaceful ?? false;
      return {
        icon: isPeaceful ? "😴" : "💀",
        title: el.nightSummary,
        message: isPeaceful
          ? el.nightPeaceful
          : `${el.nightClaimed} ${event.deaths?.length || 0} victim(s).`,
      };

    case "game_end":
      return {
        icon: event.winner === "werewolf" ? "🐺" : "🏆",
        title: el.gameOver,
        message:
          event.winnerDescription ||
          (event.winner === "werewolf" ? el.werewolvesWin : el.villagersWin),
      };

    case "system":
      return {
        icon: "ℹ️",
        title: el.system,
        message: event.message,
      };

    case "cupid_select":
      return {
        icon: "💘",
        title: el.cupidsChoice,
        message: `${event.cupidName} ${el.cupidLinks} ${event.target1Name} & ${event.target2Name}`,
      };

    case "couple_reveal":
      return {
        icon: "💕",
        title: el.loversMeet,
        message: `${event.player1Name} (${formatRoleName(event.player1Role, t)}) & ${event.player2Name} (${formatRoleName(event.player2Role, t)}) ${el.loversDiscover}`,
      };

    case "couple_death":
      return {
        icon: "💔",
        title: el.heartbreak,
        message: `${event.playerName} (${formatRoleName(event.roleId, t)}) ${el.diesOfHeartbreak} ${event.partnerName}`,
      };

    case "thief_swap":
      return {
        icon: "🎭",
        title: el.thiefsChoice,
        message: event.chosenRole
          ? `${event.thiefName} ${el.thiefBecomes} ${formatRoleName(event.chosenRole, t)}.`
          : `${event.thiefName} ${el.thiefKeepsRole}`,
      };

    case "little_girl_peek":
      if (event.caught) {
        return {
          icon: "😱",
          title: el.littleGirlCaught,
          message: `${event.playerName} ${el.caughtByWerewolves}`,
        };
      }
      return {
        icon: "👧",
        title: el.littleGirlPeeks,
        message: event.peeked
          ? `${event.playerName} ${el.peeksDuringWerewolf}`
          : `${event.playerName} ${el.decidesNotToPeek}`,
      };

    case "sheriff_election":
      return {
        icon: "🎖️",
        title: el.sheriffElected,
        message: `${event.winnerName} ${el.electedSheriff}`,
      };

    case "sheriff_speech":
      return {
        icon: "📢",
        title: el.campaignSpeech,
        message: event.message,
        speaker: event.speakerName,
      };

    default:
      const unknownEvent = event as { type: string; [key: string]: unknown };
      return {
        icon: "❓",
        title: el.unknownEvent,
        message: `Event: ${unknownEvent.type || "unknown"}`,
      };
  }
}

function formatPhaseName(phase: string | undefined, t: UITranslations): string {
  if (!phase) return "";
  const descriptions = t.eventLog.phaseDescriptions;
  return (
    descriptions[phase as keyof typeof descriptions] || phase.replace(/_/g, " ")
  );
}

function formatDeathCause(
  cause: string | undefined,
  t: UITranslations,
): string {
  if (!cause) return t.eventLog.deathCauses.eliminated;
  const causes = t.eventLog.deathCauses;
  return causes[cause as keyof typeof causes] || cause.replace(/_/g, " ");
}

function formatRoleName(roleId: string | undefined, t: UITranslations): string {
  if (!roleId) return "";
  return t.roles[roleId as keyof typeof t.roles] || roleId;
}
