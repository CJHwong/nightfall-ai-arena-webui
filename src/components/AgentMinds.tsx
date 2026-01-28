"use client";

import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { getRoleEmoji, getRoleColor, type AgentDebugInfo } from "@/lib/types";
import type { RoleId, GameEvent } from "@/lib/game-types";
import type { UITranslations } from "@/lib/i18n";
import {
  getPlayerTimeline,
  getEventTypeColor,
  getEventReasoning,
  type TimelineEntry,
} from "@/lib/playerHistory";

export function AgentMinds() {
  const { uiState, selectPlayer } = useGame();
  const { t } = useLocale();
  const {
    agentDebugHistory,
    players,
    currentSpeaker,
    selectedPlayerId,
    events,
  } = uiState;

  // Find player by id
  const findPlayer = (id: string) => players.find((p) => p.id === id);

  // If a player is selected, show their history
  if (selectedPlayerId) {
    const selectedPlayer = findPlayer(selectedPlayerId);
    if (!selectedPlayer) {
      // Player not found, clear selection
      selectPlayer(null);
      return null;
    }

    const timeline = getPlayerTimeline(
      events,
      agentDebugHistory,
      selectedPlayerId,
    );

    return (
      <aside className="w-full h-full bg-[var(--bg-surface)] flex flex-col border-l border-[var(--border-subtle)]">
        {/* Header with close button */}
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-base text-[var(--text-primary)]">
              {t.game.playerHistory}
            </h2>
            <p className="text-xs text-[var(--text-disabled)]">
              {t.agentMinds.clickToViewHistory}
            </p>
          </div>
          <button
            onClick={() => selectPlayer(null)}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-[var(--bg-interactive)] hover:bg-[var(--bg-elevated)] text-[var(--text-disabled)] hover:text-[var(--text-primary)] transition-colors text-sm"
            title={t.agentMinds.returnToLive}
          >
            ✕
          </button>
        </div>

        {/* Selected Player Header */}
        <SelectedPlayerHeader player={selectedPlayer} t={t} />

        {/* Timeline */}
        <div className="flex-1 overflow-auto p-4 flex flex-col gap-3">
          {timeline.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-disabled)] text-sm">
              {t.agentMinds.noActivityYet}
            </div>
          ) : (
            timeline.map((entry, idx) => (
              <TimelineEntryCard key={idx} entry={entry} t={t} />
            ))
          )}
        </div>
      </aside>
    );
  }

  // Default: Live mode - show current speaker
  const currentSpeakerDebug = agentDebugHistory
    .filter((d) => d.agentId === currentSpeaker)
    .slice(-1)[0];

  const recentListeners = agentDebugHistory
    .filter((d) => d.agentId !== currentSpeaker && d.decisionType === "listen")
    .slice(-5);

  const currentPlayer = currentSpeaker ? findPlayer(currentSpeaker) : null;

  // Find the most recent public speech from the current speaker
  const currentSpeakerSpeech = events
    .filter(
      (e) =>
        (e.type === "discussion" || e.type === "sheriff_speech") &&
        "speakerId" in e &&
        (e as { speakerId?: string }).speakerId === currentSpeaker,
    )
    .slice(-1)[0] as { message?: string } | undefined;

  return (
    <aside className="w-full h-full bg-[var(--bg-surface)] flex flex-col border-l border-[#B388FF40]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <div>
          <h2 className="font-display text-base text-[var(--text-primary)]">
            {t.game.agentMinds}
          </h2>
          <p className="text-xs text-[var(--text-disabled)]">
            {uiState.isRunning
              ? t.agentMinds.internalReasoning
              : events.length > 0
                ? t.agentMinds.clickToReviewDecisions
                : t.agentMinds.internalReasoning}
          </p>
        </div>
        <span className="px-2 py-1 rounded-full bg-[var(--purple-tint)] text-[var(--purple-primary)] text-[10px] font-semibold tracking-wide">
          {uiState.isRunning
            ? t.game.live
            : events.length > 0
              ? t.game.review
              : t.game.godView}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-3 flex flex-col gap-3">
        {/* Current Speaker */}
        {currentPlayer && currentSpeakerDebug ? (
          <CurrentSpeakerCard
            player={currentPlayer}
            debugInfo={currentSpeakerDebug}
            publicSpeech={currentSpeakerSpeech?.message}
            t={t}
          />
        ) : (
          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-[var(--text-disabled)] text-sm h-28 gap-2">
            {uiState.isRunning ? (
              t.agentMinds.waitingForActivity
            ) : events.length > 0 ? (
              <>
                <span className="text-[var(--text-secondary)]">
                  {t.agentMinds.gameEnded}
                </span>
                <span>{t.agentMinds.clickPlayerToReview}</span>
              </>
            ) : (
              t.agentMinds.startGameToSee
            )}
          </div>
        )}

        {/* Listening Agents */}
        {recentListeners.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium text-[var(--text-disabled)]">
              {t.agentMinds.othersListening}
            </span>

            {recentListeners.map((debug, idx) => {
              const player = findPlayer(debug.agentId);
              if (!player) return null;
              return (
                <ListenerCard
                  key={`${debug.agentId}-${idx}`}
                  name={player.name}
                  role={player.roleId}
                  icon={getRoleEmoji(player.roleId)}
                  color={getRoleColor(player.roleId)}
                  thought={extractThought(debug, t)}
                  t={t}
                />
              );
            })}
          </div>
        )}

        {/* Debug History */}
        {agentDebugHistory.length > 0 && (
          <div className="flex flex-col gap-3 mt-4">
            <span className="text-xs font-medium text-[var(--text-disabled)]">
              {t.agentMinds.recentDecisions} ({agentDebugHistory.length})
            </span>
            <div className="flex flex-col gap-2 max-h-[200px] overflow-auto">
              {agentDebugHistory
                .slice(-10)
                .reverse()
                .map((debug, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-[var(--bg-page)] text-xs"
                  >
                    <span className="text-[var(--text-secondary)] font-medium">
                      {debug.agentName}
                    </span>
                    <span className="text-[var(--text-disabled)]">
                      {" "}
                      • {formatDecisionType(debug.decisionType, t)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

interface SelectedPlayerHeaderProps {
  player: {
    id: string;
    name: string;
    roleId: RoleId;
    faction: string;
    model: string;
    isAlive: boolean;
  };
  t: UITranslations;
}

function SelectedPlayerHeader({ player, t }: SelectedPlayerHeaderProps) {
  const color = getRoleColor(player.roleId);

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

  const roleColors: Record<string, string> = {
    red: "text-[var(--red-error)]",
    green: "text-[var(--green-success)]",
    purple: "text-[var(--purple-primary)]",
    violet: "text-[var(--purple-role)]",
    yellow: "text-[var(--yellow-warning)]",
    pink: "text-[#EC4899]",
    gray: "text-[var(--text-placeholder)]",
    cyan: "text-[#06B6D4]",
  };

  return (
    <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
      <div className="flex items-center gap-3.5">
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${
            gradients[color] || gradients.gray
          } flex items-center justify-center text-2xl ${
            !player.isAlive ? "opacity-50 grayscale" : ""
          }`}
        >
          {player.isAlive ? getRoleEmoji(player.roleId) : "💀"}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-[var(--text-primary)]">
              {player.name}
            </span>
            {!player.isAlive && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--bg-interactive)] text-[9px] font-semibold text-[var(--text-disabled)] tracking-wide">
                {t.game.eliminated}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`text-xs font-medium shrink-0 ${
                roleColors[color] || roleColors.gray
              }`}
            >
              {t.roles[player.roleId as keyof typeof t.roles] || player.roleId}
            </span>
            <span className="text-xs text-[var(--text-placeholder)] shrink-0">
              •
            </span>
            <span className="text-xs text-[var(--text-disabled)] truncate min-w-0">
              {player.model}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TimelineEntryCardProps {
  entry: TimelineEntry;
  t: UITranslations;
}

function TimelineEntryCard({ entry, t }: TimelineEntryCardProps) {
  if (entry.type === "debug") {
    const debug = entry.data as AgentDebugInfo;
    return (
      <div className="p-3 rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--purple-primary)]">
            {formatDecisionType(debug.decisionType, t)}
          </span>
          <span className="text-[10px] text-[var(--text-placeholder)]">
            {new Date(debug.timestamp).toLocaleTimeString()}
          </span>
        </div>
        {debug.reasoning && (
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed italic">
            &quot;{debug.reasoning}&quot;
          </p>
        )}
      </div>
    );
  }

  // Event entry
  const event = entry.data as GameEvent;
  const content = getEventContent(event, t);
  const reasoning = getEventReasoning(event);
  const colorClass = getEventTypeColor(event);

  return (
    <div className="p-3 rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${colorClass}`}>
          {getEventTypeLabel(event, t)}
        </span>
        <span className="text-[10px] text-[var(--text-placeholder)]">
          R{event.round} • {new Date(event.timestamp).toLocaleTimeString()}
        </span>
      </div>
      {content && (
        <p className="text-sm text-[var(--text-primary)] leading-relaxed">
          {content}
        </p>
      )}
      {reasoning && (
        <p className="text-xs text-[var(--text-tertiary)] leading-relaxed italic border-l-2 border-[var(--border-subtle)] pl-2">
          {reasoning}
        </p>
      )}
    </div>
  );
}

interface CurrentSpeakerCardProps {
  player: {
    id: string;
    name: string;
    roleId: RoleId;
    faction: string;
    model: string;
  };
  debugInfo: AgentDebugInfo;
  publicSpeech?: string;
  t: UITranslations;
}

function CurrentSpeakerCard({
  player,
  debugInfo,
  publicSpeech,
  t,
}: CurrentSpeakerCardProps) {
  const color = getRoleColor(player.roleId);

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

  const roleColors: Record<string, string> = {
    red: "text-[var(--red-error)]",
    green: "text-[var(--green-success)]",
    purple: "text-[var(--purple-primary)]",
    violet: "text-[var(--purple-role)]",
    yellow: "text-[var(--yellow-warning)]",
    pink: "text-[#EC4899]",
    gray: "text-[var(--text-placeholder)]",
    cyan: "text-[#06B6D4]",
  };

  // Extract context from userPrompt - get recent speakers/events mentioned
  const contextSummary = extractContextSummary(debugInfo.userPrompt);

  return (
    <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border-2 border-[var(--orange-primary)] shadow-[0_0_20px_#FF5C0030] flex flex-col gap-3">
      {/* Player Header */}
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${
            gradients[color] || gradients.gray
          } flex items-center justify-center text-xl`}
        >
          {getRoleEmoji(player.roleId)}
        </div>
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {player.name}
          </span>
          <div className="flex items-center gap-1.5 text-[11px] min-w-0">
            <span
              className={`font-medium shrink-0 ${roleColors[color] || roleColors.gray}`}
            >
              {t.roles[player.roleId as keyof typeof t.roles] || player.roleId}
            </span>
            <span className="text-[var(--text-placeholder)] shrink-0">•</span>
            <span className="text-[var(--text-disabled)] truncate min-w-0">
              {player.model}
            </span>
          </div>
        </div>
        <span className="text-[10px] text-[var(--text-placeholder)] shrink-0">
          {new Date(debugInfo.timestamp).toLocaleTimeString()}
        </span>
      </div>

      {/* Context Section - What they're reacting to */}
      {contextSummary && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-[var(--purple-primary)] uppercase tracking-wider">
              {t.agentMinds.context}
            </span>
            <div className="flex-1 h-px bg-[var(--border-subtle)]" />
          </div>
          <p className="text-xs text-[var(--text-tertiary)] leading-relaxed pl-2 border-l-2 border-[var(--purple-primary)]/30">
            {contextSummary}
          </p>
        </div>
      )}

      {/* Internal Thinking Section */}
      {debugInfo.reasoning && (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-[var(--yellow-warning)] uppercase tracking-wider">
              🧠 {t.agentMinds.thinking}
            </span>
            <div className="flex-1 h-px bg-[var(--border-subtle)]" />
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic bg-[var(--bg-page)] p-2.5 rounded-lg">
            &quot;{debugInfo.reasoning}&quot;
          </p>
        </div>
      )}

      {/* Public Speech Section */}
      {publicSpeech && (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-[var(--green-success)] uppercase tracking-wider">
              💬 {t.agentMinds.publicSpeech}
            </span>
            <div className="flex-1 h-px bg-[var(--border-subtle)]" />
          </div>
          <p className="text-xs text-[var(--text-primary)] leading-relaxed bg-[var(--green-tint)] p-2.5 rounded-lg border border-[var(--green-success)]/20">
            {publicSpeech}
          </p>
        </div>
      )}

      {/* Fallback if no reasoning or speech */}
      {!debugInfo.reasoning && !publicSpeech && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[var(--text-disabled)] tracking-wide">
            {formatDecisionType(debugInfo.decisionType, t)}
          </span>
          <p className="text-sm text-[var(--text-tertiary)] italic">
            {t.agentMinds.waitingForActivity}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Extract a summary of context from the userPrompt
 * This looks for mentions of recent speakers or events
 */
function extractContextSummary(userPrompt: string): string | null {
  if (!userPrompt) return null;

  // Try to find recent discussion mentions
  const lines = userPrompt.split("\n").filter((l) => l.trim());

  // Look for lines that mention other players speaking
  const speakerMentions: string[] = [];
  for (const line of lines) {
    // Match patterns like "Player said:" or "Player: message"
    const speakerMatch = line.match(/^([^:]+):\s*(.+)$/);
    if (speakerMatch && speakerMatch[1].length < 30) {
      speakerMentions.push(speakerMatch[1].trim());
    }
  }

  if (speakerMentions.length > 0) {
    const uniqueSpeakers = [...new Set(speakerMentions)].slice(-3);
    return `Reacting to: ${uniqueSpeakers.join(", ")}`;
  }

  // If we can't extract speakers, return a truncated context
  const contextPreview = userPrompt.slice(0, 150).trim();
  if (contextPreview.length > 0 && contextPreview.length < userPrompt.length) {
    return contextPreview + "...";
  }

  return contextPreview || null;
}

interface ListenerCardProps {
  name: string;
  role: RoleId;
  icon: string;
  color: string;
  thought: string;
  t: UITranslations;
}

function ListenerCard({
  name,
  role,
  icon,
  color,
  thought,
  t,
}: ListenerCardProps) {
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

  const roleColors: Record<string, string> = {
    red: "text-[var(--red-error)]",
    green: "text-[var(--green-success)]",
    purple: "text-[var(--purple-primary)]",
    violet: "text-[var(--purple-role)]",
    yellow: "text-[var(--yellow-warning)]",
    pink: "text-[#EC4899]",
    gray: "text-[var(--text-placeholder)]",
    cyan: "text-[#06B6D4]",
  };

  return (
    <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <div
          className={`w-8 h-8 rounded-lg bg-gradient-to-br ${
            gradients[color] || gradients.gray
          } flex items-center justify-center`}
        >
          <span className="text-base">{icon}</span>
        </div>
        <span className="text-sm font-medium text-[var(--text-primary)] truncate">
          {name}
        </span>
        <span
          className={`text-xs shrink-0 ${roleColors[color] || roleColors.gray}`}
        >
          • {t.roles[role as keyof typeof t.roles] || role}
        </span>
      </div>
      <p className="text-sm italic text-[var(--text-tertiary)] leading-relaxed">
        &quot;{thought}&quot;
      </p>
    </div>
  );
}

function formatDecisionType(type: string, t: UITranslations): string {
  const key = type as keyof typeof t.decisions;
  return t.decisions[key] || type.replace(/_/g, " ");
}

function extractThought(debug: AgentDebugInfo, t: UITranslations): string {
  if (debug.reasoning) {
    return debug.reasoning;
  }
  // Return generic "thinking" message
  return formatDecisionType(debug.decisionType, t) + "...";
}

// Helper to get event type label with translations
function getEventTypeLabel(event: GameEvent, t: UITranslations): string {
  const labels: Record<string, keyof typeof t.events> = {
    discussion: "speech",
    sheriff_speech: "sheriffSpeech",
    vote: "vote",
    death: "death",
    couple_death: "coupleDeath",
    listen: "listening",
    werewolf_kill: "werewolfAttack",
    werewolf_discuss: "wolfPackDiscussion",
    seer_result: "seerInvestigation",
    witch_action: "witchAction",
    hunter_revenge: "hunterRevenge",
    cupid_select: "cupidSelection",
    couple_reveal: "coupleRevealed",
    thief_swap: "thiefSwap",
    little_girl_peek: "littleGirlPeek",
  };
  const key = labels[event.type];
  return key ? t.events[key] : event.type.replace(/_/g, " ");
}

// Helper to get event content with translations
function getEventContent(event: GameEvent, t: UITranslations): string {
  switch (event.type) {
    case "discussion":
    case "sheriff_speech":
      return (event as { message?: string }).message || "";

    case "vote": {
      const voteEvent = event as { targetName?: string | null };
      return voteEvent.targetName
        ? `${t.actions.votedFor} ${voteEvent.targetName}`
        : t.actions.abstained;
    }

    case "death":
    case "couple_death": {
      const deathEvent = event as { cause?: string; description?: string };
      return deathEvent.description || `${deathEvent.cause}`;
    }

    case "werewolf_kill": {
      const killEvent = event as { targetName?: string };
      return `${t.actions.targeted} ${killEvent.targetName}`;
    }

    case "werewolf_discuss":
      return (event as { message?: string }).message || "";

    case "seer_result": {
      const seerEvent = event as {
        targetName?: string;
        isWerewolf?: boolean;
        faction?: string;
      };
      const result = seerEvent.isWerewolf
        ? t.factions.werewolf
        : t.factions.villager;
      return `${t.actions.investigated} ${seerEvent.targetName}: ${result}`;
    }

    case "witch_action": {
      const witchEvent = event as {
        action?: string;
        targetName?: string;
        saved?: boolean;
        poisoned?: boolean;
      };
      if (witchEvent.saved)
        return `${t.actions.saved} ${witchEvent.targetName}`;
      if (witchEvent.poisoned)
        return `${t.actions.poisoned} ${witchEvent.targetName}`;
      return witchEvent.action || "";
    }

    case "hunter_revenge": {
      const hunterEvent = event as { targetName?: string | null };
      return hunterEvent.targetName
        ? `${t.actions.shot} ${hunterEvent.targetName}`
        : t.actions.didNotShoot;
    }

    case "cupid_select": {
      const cupidEvent = event as {
        target1Name?: string;
        target2Name?: string;
      };
      return `${t.actions.linked} ${cupidEvent.target1Name} ${t.actions.and} ${cupidEvent.target2Name}`;
    }

    case "thief_swap": {
      const thiefEvent = event as { chosenRole?: string | null };
      return thiefEvent.chosenRole
        ? `${t.actions.chose} ${thiefEvent.chosenRole}`
        : t.actions.keptRole;
    }

    case "little_girl_peek": {
      const peekEvent = event as {
        peeked?: boolean;
        caught?: boolean;
        sawWerewolves?: string[];
      };
      if (!peekEvent.peeked) return t.actions.didNotPeek;
      if (peekEvent.caught) return t.actions.caughtPeeking;
      return `${t.actions.peeked}, ${t.actions.sawWerewolves} ${peekEvent.sawWerewolves?.length || 0}`;
    }

    default:
      return "";
  }
}
