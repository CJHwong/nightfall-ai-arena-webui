"use client";

import { useRef, useEffect } from "react";
import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { getRoleEmoji, getRoleColor } from "@/lib/types";
import type { RoleId, GameEvent } from "@/lib/game-types";
import type { UITranslations } from "@/lib/i18n";

interface SpeechEvent {
  type: string;
  speakerId?: string;
  speakerName: string;
  speakerRole?: RoleId;
  message: string;
  timestamp: number;
  round: number;
  isNarrator?: boolean;
  isHost?: boolean;
  icon?: string;
}

// Raw event types with their different field names
interface RawDiscussionEvent {
  type: "discussion" | "sheriff_speech";
  speakerId: string;
  speakerName: string;
  speakerRole?: RoleId;
  message: string;
  timestamp: number;
  round: number;
}

interface RawWerewolfDiscussEvent {
  type: "werewolf_discuss";
  werewolfId: string;
  werewolfName: string;
  message: string;
  timestamp: number;
  round: number;
}

export function LiveSpeech() {
  const { uiState } = useGame();
  const { t } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { events, currentSpeaker, players, isRunning } = uiState;

  // Narrator event types we want to show
  const narratorEventTypes = [
    "phase_change",
    "death",
    "night_summary",
    "vote_result",
    "vote",
    "witch_action",
    "seer_result",
    "werewolf_kill",
    "hunter_revenge",
    "cupid_select",
    "couple_reveal",
    "couple_death",
    "thief_swap",
    "little_girl_peek",
    "sheriff_election",
    "game_end",
  ];

  // Filter to speech events and important narrator events
  const speechEvents = events
    .filter(
      (e) =>
        ((e.type === "discussion" ||
          e.type === "sheriff_speech" ||
          e.type === "werewolf_discuss") &&
          "message" in e) ||
        narratorEventTypes.includes(e.type),
    )
    .map((e): SpeechEvent => {
      // Normalize werewolf_discuss events which use different field names
      if (e.type === "werewolf_discuss") {
        const we = e as unknown as RawWerewolfDiscussEvent;
        return {
          type: we.type,
          speakerId: we.werewolfId,
          speakerName: we.werewolfName,
          message: we.message,
          timestamp: we.timestamp,
          round: we.round,
        };
      }
      // discussion and sheriff_speech use standard field names
      if (e.type === "discussion" || e.type === "sheriff_speech") {
        const de = e as unknown as RawDiscussionEvent;
        return {
          type: de.type,
          speakerId: de.speakerId,
          speakerName: de.speakerName,
          speakerRole: de.speakerRole,
          message: de.message,
          timestamp: de.timestamp,
          round: de.round,
        };
      }
      // Narrator events
      return formatNarratorEvent(e, t);
    });

  // Get the current speaker info
  const currentSpeakerPlayer = currentSpeaker
    ? players.find((p) => p.id === currentSpeaker)
    : null;

  // Auto-scroll to bottom on new speeches
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [speechEvents.length]);

  // Find player info for a speaker
  const findPlayer = (speakerId?: string, speakerName?: string) => {
    if (speakerId) {
      return players.find((p) => p.id === speakerId);
    }
    if (speakerName) {
      return players.find((p) => p.name === speakerName);
    }
    return null;
  };

  const gradients: Record<string, string> = {
    red: "from-[var(--red-error)] to-[var(--red-dark)]",
    green: "from-[var(--green-success)] to-[var(--green-dark)]",
    purple: "from-[var(--purple-primary)] to-[var(--purple-dark)]",
    violet: "from-[var(--purple-role)] to-[var(--purple-role-dark)]",
    yellow: "from-[var(--yellow-warning)] to-[var(--yellow-dark)]",
    pink: "from-[#EC4899] to-[#BE185D]",
    gray: "from-[var(--text-disabled)] to-[var(--text-placeholder)]",
    cyan: "from-[#06B6D4] to-[#0891B2]",
  };

  return (
    <aside className="w-full h-full bg-[var(--bg-surface)] flex flex-col border-r border-[var(--border-subtle)]">
      {/* Compact Header */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <p className="text-[var(--text-disabled)] text-sm">
          {t.liveSpeech.subtitle}
        </p>
        {isRunning && (
          <div className="flex items-center gap-2 px-2.5 py-1 bg-[var(--green-tint)] rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--green-success)] shadow-[0_0_6px_var(--green-glow)] animate-pulse" />
            <span className="text-[var(--green-success)] text-[10px] font-semibold tracking-wide">
              {t.game.live}
            </span>
          </div>
        )}
      </div>

      {/* Current Speaker Banner */}
      {currentSpeakerPlayer && isRunning && (
        <div className="p-4 bg-gradient-to-r from-[var(--orange-primary)] to-[var(--orange-light)] flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg bg-gradient-to-br ${
              gradients[getRoleColor(currentSpeakerPlayer.roleId)] ||
              gradients.gray
            } flex items-center justify-center text-xl`}
          >
            {getRoleEmoji(currentSpeakerPlayer.roleId)}
          </div>
          <div className="flex-1">
            <div className="text-xs text-white/80 font-medium">
              {t.liveSpeech.currentSpeaker}
            </div>
            <div className="text-white font-semibold">
              {currentSpeakerPlayer.name}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <div
              className="w-2 h-2 rounded-full bg-white/60 animate-pulse"
              style={{ animationDelay: "0.2s" }}
            />
            <div
              className="w-2 h-2 rounded-full bg-white/30 animate-pulse"
              style={{ animationDelay: "0.4s" }}
            />
          </div>
        </div>
      )}

      {/* Speech List */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto p-4 flex flex-col gap-4"
      >
        {speechEvents.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[var(--text-disabled)] text-sm text-center px-4">
            {t.liveSpeech.noSpeechYet}
          </div>
        ) : (
          speechEvents.map((speech, idx) => {
            // Narrator/System events have different styling
            if (speech.isNarrator) {
              const isHost = speech.isHost;
              return (
                <div key={idx} className="flex gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center text-lg ${
                      isHost
                        ? "bg-gradient-to-br from-[var(--purple-primary)] to-[var(--purple-dark)]"
                        : "bg-[var(--bg-interactive)]"
                    }`}
                  >
                    {speech.icon || "📢"}
                  </div>
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isHost
                            ? "text-[var(--purple-primary)]"
                            : "text-[var(--text-disabled)]"
                        }`}
                      >
                        {speech.speakerName}
                      </span>
                      <span className="text-[10px] text-[var(--text-placeholder)]">
                        R{speech.round}
                      </span>
                    </div>
                    <div
                      className={`p-3 rounded-xl rounded-tl-sm ${
                        isHost
                          ? "bg-[var(--purple-tint)] border border-[var(--purple-primary)]/30"
                          : "bg-[var(--bg-page)] border border-[var(--border-subtle)]"
                      }`}
                    >
                      <p
                        className={`text-sm leading-relaxed ${
                          isHost
                            ? "text-[var(--text-secondary)]"
                            : "text-[var(--text-tertiary)]"
                        }`}
                      >
                        {speech.message}
                      </p>
                    </div>
                  </div>
                </div>
              );
            }

            const player = findPlayer(speech.speakerId, speech.speakerName);
            const roleId = player?.roleId || speech.speakerRole;
            const color = roleId ? getRoleColor(roleId) : "gray";
            const isWolfChat = speech.type === "werewolf_discuss";

            return (
              <div
                key={idx}
                className={`flex gap-3 ${isWolfChat ? "opacity-80" : ""}`}
              >
                {/* Avatar */}
                <div
                  className={`w-10 h-10 rounded-lg shrink-0 bg-gradient-to-br ${
                    gradients[color] || gradients.gray
                  } flex items-center justify-center text-lg`}
                >
                  {roleId ? getRoleEmoji(roleId) : "❓"}
                </div>

                {/* Speech Bubble */}
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {speech.speakerName}
                    </span>
                    {isWolfChat && (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--red-tint)] text-[var(--red-error)] text-[10px] font-medium">
                        🐺 Wolf Chat
                      </span>
                    )}
                    <span className="text-[10px] text-[var(--text-placeholder)]">
                      R{speech.round}
                    </span>
                  </div>
                  <div
                    className={`p-3 rounded-xl rounded-tl-sm ${
                      isWolfChat
                        ? "bg-[var(--red-tint)] border border-[#EF444440]"
                        : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                    }`}
                  >
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {speech.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

// Format narrator events into speech-like format
function formatNarratorEvent(event: GameEvent, t: UITranslations): SpeechEvent {
  const narrator = t.narrator.narrator;
  const system = t.narrator.system;

  // Base for host announcements (phase changes where host actually speaks)
  const hostBase = {
    timestamp: event.timestamp,
    round: event.round,
    speakerName: narrator,
    isNarrator: true,
    isHost: true,
  };

  // Base for system events (notifications about what happened)
  const eventBase = {
    timestamp: event.timestamp,
    round: event.round,
    speakerName: system,
    isNarrator: true,
    isHost: false,
  };

  switch (event.type) {
    // HOST ANNOUNCEMENTS - phase changes where the host speaks
    case "phase_change": {
      const phaseIcons: Record<string, string> = {
        night_start: "🌙",
        werewolf_turn: "🐺",
        seer_turn: "🔮",
        witch_turn: "🧙‍♀️",
        cupid_turn: "💘",
        couple_reveal: "💕",
        thief_turn: "🎭",
        night_resolve: "🌅",
        day_resolve: "🌇",
        day_start: "☀️",
        discussion: "💬",
        voting: "🗳️",
        hunter_revenge: "🏹",
        sheriff_election: "🎖️",
        sheriff_speeches: "📢",
        sheriff_voting: "🗳️",
        game_over: "🏁",
      };
      const phase = (event as { to?: string }).to || "";
      const phaseKey = phase as keyof typeof t.eventLog.phaseDescriptions;
      const message =
        t.eventLog.phaseDescriptions[phaseKey] ||
        `${t.narrator.enteringPhase} ${phase}`;
      return {
        ...hostBase,
        type: "phase_change",
        message,
        icon: phaseIcons[phase] || "⏳",
      };
    }

    // EVENT NOTIFICATIONS - things that happened (not host speech)
    case "death": {
      const e = event as {
        playerName?: string;
        roleId?: string;
        cause?: string;
      };
      const role = e.roleId
        ? t.roles[e.roleId as keyof typeof t.roles] || e.roleId
        : "";
      return {
        ...eventBase,
        type: "death",
        message: `${e.playerName} (${role}) - ${t.eventLog.death}`,
        icon: "💀",
      };
    }

    case "night_summary": {
      const e = event as {
        peacefulNight?: boolean;
        peaceful?: boolean;
        deaths?: Array<{ name: string }>;
      };
      const peaceful = e.peacefulNight ?? e.peaceful ?? false;
      return {
        ...eventBase,
        type: "night_summary",
        message: peaceful
          ? t.narrator.peacefulNight
          : `${e.deaths?.length || 0} ${t.narrator.deathsLastNight}`,
        icon: peaceful ? "😴" : "💀",
      };
    }

    case "vote_result": {
      const e = event as { eliminatedName?: string | null };
      return {
        ...eventBase,
        type: "vote_result",
        message: e.eliminatedName
          ? `${e.eliminatedName} ${t.narrator.eliminatedByVote}`
          : t.narrator.voteInconclusive,
        icon: "📊",
      };
    }

    case "vote": {
      const e = event as { voterName?: string; targetName?: string | null };
      return {
        ...eventBase,
        type: "vote",
        message: e.targetName
          ? `${e.voterName} ${t.narrator.votedFor} ${e.targetName}`
          : `${e.voterName} ${t.narrator.abstained}`,
        icon: "🗳️",
      };
    }

    case "witch_action": {
      const e = event as { action?: string; targetName?: string };
      if (e.action === "save") {
        return {
          ...eventBase,
          type: "witch_action",
          message: `${t.narrator.witchSaved} ${e.targetName}`,
          icon: "🧪",
        };
      } else if (e.action === "poison") {
        return {
          ...eventBase,
          type: "witch_action",
          message: `${t.narrator.witchPoisoned} ${e.targetName}`,
          icon: "☠️",
        };
      }
      return {
        ...eventBase,
        type: "witch_action",
        message: t.narrator.witchNoAction,
        icon: "🧙‍♀️",
      };
    }

    case "seer_result": {
      const e = event as {
        targetName?: string;
        isWerewolf?: boolean;
        faction?: string;
      };
      const isWolf = e.isWerewolf || e.faction === "werewolf";
      const faction = isWolf ? t.factions.werewolf : t.factions.villager;
      return {
        ...eventBase,
        type: "seer_result",
        message: `${e.targetName} ${t.narrator.seerResult} ${faction}`,
        icon: "🔮",
      };
    }

    case "werewolf_kill": {
      const e = event as { targetName?: string };
      return {
        ...eventBase,
        type: "werewolf_kill",
        message: `${t.narrator.werewolvesTargeted} ${e.targetName}`,
        icon: "🐺",
      };
    }

    case "hunter_revenge": {
      const e = event as {
        hunterName?: string;
        playerName?: string;
        targetName?: string | null;
      };
      const hunter = e.hunterName || e.playerName || t.narrator.hunter;
      return {
        ...eventBase,
        type: "hunter_revenge",
        message: e.targetName
          ? `${hunter} ${t.narrator.hunterShot} ${e.targetName}!`
          : `${hunter} ${t.narrator.hunterNoShot}`,
        icon: "🏹",
      };
    }

    case "cupid_select": {
      const e = event as { target1Name?: string; target2Name?: string };
      return {
        ...eventBase,
        type: "cupid_select",
        message: `${t.roles.cupid} ${t.narrator.coupleLinked}: ${e.target1Name} & ${e.target2Name}`,
        icon: "💘",
      };
    }

    case "couple_reveal": {
      const e = event as { player1Name?: string; player2Name?: string };
      return {
        ...eventBase,
        type: "couple_reveal",
        message: `${e.player1Name} & ${e.player2Name} ${t.narrator.loversDiscover}`,
        icon: "💕",
      };
    }

    case "couple_death": {
      const e = event as { playerName?: string; partnerName?: string };
      return {
        ...eventBase,
        type: "couple_death",
        message: `${e.playerName} ${t.narrator.diesOfHeartbreak} ${e.partnerName}`,
        icon: "💔",
      };
    }

    case "thief_swap": {
      const e = event as { thiefName?: string; chosenRole?: string | null };
      const role = e.chosenRole
        ? t.roles[e.chosenRole as keyof typeof t.roles] || e.chosenRole
        : null;
      return {
        ...eventBase,
        type: "thief_swap",
        message: role
          ? `${t.narrator.thiefBecame} ${role}`
          : t.narrator.thiefKeptRole,
        icon: "🎭",
      };
    }

    case "little_girl_peek": {
      const e = event as {
        playerName?: string;
        peeked?: boolean;
        caught?: boolean;
      };
      if (e.caught) {
        return {
          ...eventBase,
          type: "little_girl_peek",
          message: `${e.playerName} ${t.narrator.littleGirlCaught}`,
          icon: "😱",
        };
      }
      return {
        ...eventBase,
        type: "little_girl_peek",
        message: e.peeked
          ? `${e.playerName} ${t.narrator.littleGirlPeeked}`
          : `${e.playerName} ${t.narrator.littleGirlDidNotPeek}`,
        icon: "👧",
      };
    }

    case "sheriff_election": {
      const e = event as { winnerName?: string };
      return {
        ...eventBase,
        type: "sheriff_election",
        message: `${e.winnerName} ${t.narrator.sheriffElected}`,
        icon: "🎖️",
      };
    }

    case "game_end": {
      const e = event as { winner?: string };
      return {
        ...eventBase,
        type: "game_end",
        message:
          e.winner === "werewolf"
            ? t.narrator.werewolvesWin
            : t.narrator.villagersWin,
        icon: e.winner === "werewolf" ? "🐺" : "🏆",
      };
    }

    default:
      return {
        ...eventBase,
        type: event.type,
        message: `${event.type}`,
        icon: "📢",
      };
  }
}
