import type { GameEvent } from "./game-types";
import type { AgentDebugInfo } from "./types";

/**
 * Timeline entry that can be either a game event or debug info
 */
export interface TimelineEntry {
  type: "event" | "debug";
  timestamp: number;
  data: GameEvent | AgentDebugInfo;
}

/**
 * Extract the player ID from an event if the player is the subject/actor
 */
function getPlayerIdFromEvent(event: GameEvent): string | null {
  // Handle all the different player ID field variations
  switch (event.type) {
    case "discussion":
    case "sheriff_speech":
      return (event as { speakerId?: string }).speakerId || null;

    case "vote":
      return (event as { voterId?: string }).voterId || null;

    case "death":
    case "couple_death":
    case "listen":
    case "little_girl_peek":
      return (event as { playerId?: string }).playerId || null;

    case "werewolf_kill":
    case "werewolf_discuss":
      return (event as { werewolfId?: string }).werewolfId || null;

    case "seer_result":
      return (event as { seerId?: string }).seerId || null;

    case "witch_action":
      return (event as { witchId?: string }).witchId || null;

    case "hunter_revenge":
      return (event as { hunterId?: string }).hunterId || null;

    case "cupid_select":
      return (event as { cupidId?: string }).cupidId || null;

    case "thief_swap":
      return (event as { thiefId?: string }).thiefId || null;

    default:
      return null;
  }
}

/**
 * Check if an event involves a specific player (either as actor or target)
 */
function eventInvolvesPlayer(event: GameEvent, playerId: string): boolean {
  const actorId = getPlayerIdFromEvent(event);
  if (actorId === playerId) return true;

  // Also check if player is the target of certain events
  switch (event.type) {
    case "death":
    case "couple_death":
      return (event as { playerId?: string }).playerId === playerId;

    case "werewolf_kill":
      return (event as { targetId?: string }).targetId === playerId;

    case "seer_result":
      return (event as { targetId?: string }).targetId === playerId;

    case "witch_action":
      return (
        (event as { targetId?: string }).targetId === playerId ||
        (event as { savedTarget?: string }).savedTarget === playerId ||
        (event as { poisonTarget?: string }).poisonTarget === playerId
      );

    case "hunter_revenge":
      return (event as { targetId?: string }).targetId === playerId;

    case "vote":
      return (event as { targetId?: string }).targetId === playerId;

    case "cupid_select":
      return (
        (event as { target1Id?: string }).target1Id === playerId ||
        (event as { target2Id?: string }).target2Id === playerId
      );

    case "couple_reveal":
      return (
        (event as { player1Id?: string }).player1Id === playerId ||
        (event as { player2Id?: string }).player2Id === playerId
      );

    default:
      return false;
  }
}

/**
 * Filter events where the player is the primary actor (not just mentioned)
 */
export function filterEventsByPlayer(
  events: GameEvent[],
  playerId: string,
): GameEvent[] {
  return events.filter((event) => {
    const actorId = getPlayerIdFromEvent(event);
    return actorId === playerId;
  });
}

/**
 * Filter events where the player is involved (either as actor or target)
 */
export function filterEventsInvolvingPlayer(
  events: GameEvent[],
  playerId: string,
): GameEvent[] {
  return events.filter((event) => eventInvolvesPlayer(event, playerId));
}

/**
 * Filter debug entries for a specific player
 */
export function filterDebugByPlayer(
  debugHistory: AgentDebugInfo[],
  playerId: string,
): AgentDebugInfo[] {
  return debugHistory.filter((debug) => debug.agentId === playerId);
}

/**
 * Merge events and debug info into a single chronological timeline
 */
export function getPlayerTimeline(
  events: GameEvent[],
  debugHistory: AgentDebugInfo[],
  playerId: string,
): TimelineEntry[] {
  const playerEvents = filterEventsByPlayer(events, playerId);
  const playerDebug = filterDebugByPlayer(debugHistory, playerId);

  const timeline: TimelineEntry[] = [
    ...playerEvents.map((event) => ({
      type: "event" as const,
      timestamp: event.timestamp,
      data: event,
    })),
    ...playerDebug.map((debug) => ({
      type: "debug" as const,
      timestamp: debug.timestamp,
      data: debug,
    })),
  ];

  // Sort by timestamp
  return timeline.sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Event type to translation key mapping
 */
export const EVENT_TYPE_KEYS: Record<string, string> = {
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

/**
 * Get a display label for an event type (fallback for non-translated contexts)
 */
export function getEventTypeLabel(event: GameEvent): string {
  const labels: Record<string, string> = {
    discussion: "Speech",
    sheriff_speech: "Sheriff Speech",
    vote: "Vote",
    death: "Death",
    couple_death: "Couple Death",
    listen: "Listening",
    werewolf_kill: "Werewolf Attack",
    werewolf_discuss: "Wolf Pack Discussion",
    seer_result: "Seer Investigation",
    witch_action: "Witch Action",
    hunter_revenge: "Hunter Revenge",
    cupid_select: "Cupid Selection",
    couple_reveal: "Couple Revealed",
    thief_swap: "Thief Swap",
    little_girl_peek: "Little Girl Peek",
  };
  return labels[event.type] || event.type.replace(/_/g, " ");
}

/**
 * Get color class for event type
 */
export function getEventTypeColor(event: GameEvent): string {
  const colors: Record<string, string> = {
    discussion: "text-[var(--green-success)]",
    sheriff_speech: "text-[var(--green-success)]",
    vote: "text-[var(--orange-primary)]",
    death: "text-[var(--red-error)]",
    couple_death: "text-[var(--red-error)]",
    listen: "text-[var(--text-disabled)]",
    werewolf_kill: "text-[var(--red-error)]",
    werewolf_discuss: "text-[var(--red-error)]",
    seer_result: "text-[var(--purple-primary)]",
    witch_action: "text-[var(--purple-role)]",
    hunter_revenge: "text-[var(--yellow-warning)]",
    cupid_select: "text-[#EC4899]",
    couple_reveal: "text-[#EC4899]",
    thief_swap: "text-[var(--text-placeholder)]",
    little_girl_peek: "text-[#06B6D4]",
  };
  return colors[event.type] || "text-[var(--text-secondary)]";
}

/**
 * Extract displayable content from an event
 */
export function getEventContent(event: GameEvent): string {
  switch (event.type) {
    case "discussion":
    case "sheriff_speech":
      return (event as { message?: string }).message || "";

    case "vote": {
      const voteEvent = event as { targetName?: string | null };
      return voteEvent.targetName
        ? `Voted for ${voteEvent.targetName}`
        : "Abstained";
    }

    case "death":
    case "couple_death": {
      const deathEvent = event as { cause?: string; description?: string };
      return deathEvent.description || `Died: ${deathEvent.cause}`;
    }

    case "werewolf_kill": {
      const killEvent = event as { targetName?: string };
      return `Targeted ${killEvent.targetName}`;
    }

    case "werewolf_discuss":
      return (event as { message?: string }).message || "";

    case "seer_result": {
      const seerEvent = event as {
        targetName?: string;
        isWerewolf?: boolean;
        faction?: string;
      };
      const result = seerEvent.isWerewolf ? "Werewolf" : seerEvent.faction;
      return `Investigated ${seerEvent.targetName}: ${result}`;
    }

    case "witch_action": {
      const witchEvent = event as {
        action?: string;
        targetName?: string;
        saved?: boolean;
        poisoned?: boolean;
      };
      if (witchEvent.saved) return `Saved ${witchEvent.targetName}`;
      if (witchEvent.poisoned) return `Poisoned ${witchEvent.targetName}`;
      return `Action: ${witchEvent.action}`;
    }

    case "hunter_revenge": {
      const hunterEvent = event as { targetName?: string | null };
      return hunterEvent.targetName
        ? `Shot ${hunterEvent.targetName}`
        : "Did not shoot";
    }

    case "cupid_select": {
      const cupidEvent = event as {
        target1Name?: string;
        target2Name?: string;
      };
      return `Linked ${cupidEvent.target1Name} and ${cupidEvent.target2Name}`;
    }

    case "couple_reveal": {
      const coupleEvent = event as {
        player1Name?: string;
        player2Name?: string;
      };
      return `Coupled with ${coupleEvent.player1Name} or ${coupleEvent.player2Name}`;
    }

    case "thief_swap": {
      const thiefEvent = event as { chosenRole?: string | null };
      return thiefEvent.chosenRole
        ? `Chose ${thiefEvent.chosenRole}`
        : "Kept original role";
    }

    case "little_girl_peek": {
      const peekEvent = event as {
        peeked?: boolean;
        caught?: boolean;
        sawWerewolves?: string[];
      };
      if (!peekEvent.peeked) return "Did not peek";
      if (peekEvent.caught) return "Peeked and was caught!";
      return `Peeked, saw ${peekEvent.sawWerewolves?.length || 0} werewolves`;
    }

    default:
      return "";
  }
}

/**
 * Extract reasoning from an event if available
 */
export function getEventReasoning(event: GameEvent): string | null {
  return (event as { reasoning?: string }).reasoning || null;
}
