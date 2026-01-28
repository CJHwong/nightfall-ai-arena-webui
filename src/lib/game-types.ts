// Type definitions mirrored from nightfall-ai-arena for client-side use
// These are just type definitions, no runtime imports

export type RoleId =
  | "werewolf"
  | "villager"
  | "seer"
  | "witch"
  | "hunter"
  | "cupid"
  | "thief"
  | "little_girl";

export type Faction = "werewolf" | "villager";

export type GamePhase =
  | "setup"
  | "sheriff_election"
  | "sheriff_speeches"
  | "sheriff_voting"
  | "night_start"
  | "thief_turn"
  | "cupid_turn"
  | "couple_reveal"
  | "seer_turn"
  | "werewolf_turn"
  | "witch_turn"
  | "night_resolve"
  | "day_start"
  | "discussion"
  | "voting"
  | "day_resolve"
  | "hunter_revenge"
  | "game_over";

export type DeathCause =
  | "werewolf_kill"
  | "witch_poison"
  | "hunter_shot"
  | "vote"
  | "couple_death";

export interface PlayerPersona {
  styleLabel: string;
  temperament?: "aggressive" | "passive" | "balanced";
}

export interface Player {
  id: string;
  name: string;
  roleId: RoleId;
  faction: Faction;
  isAlive: boolean;
  model: string;
  provider: string;
  persona?: PlayerPersona;
}

export interface WitchPotions {
  hasAntidote: boolean;
  hasPoison: boolean;
}

export interface GameState {
  phase: GamePhase;
  round: number;
  players: readonly Player[];
  witchPotions: WitchPotions;
  pendingWerewolfTarget: string | null;
  winner: Faction | null;
}

// Event types - matching the game engine exactly
export interface BaseEvent {
  timestamp: number;
  round: number;
}

export interface GameStartEvent extends BaseEvent {
  type: "game_start";
  playerCount: number;
  roleDistribution?: Record<RoleId, number>;
  playerNames?: readonly string[];
}

export interface PhaseChangeEvent extends BaseEvent {
  type: "phase_change";
  from: GamePhase;
  to: GamePhase;
}

export interface DeathEvent extends BaseEvent {
  type: "death";
  playerId: string;
  playerName: string;
  roleId: RoleId;
  cause: DeathCause;
  description?: string;
}

export interface DiscussionEvent extends BaseEvent {
  type: "discussion";
  speakerId: string;
  speakerName: string;
  speakerRole?: RoleId;
  message: string;
  reasoning?: string;
}

export interface ListenEvent extends BaseEvent {
  type: "listen";
  playerId: string;
  playerName: string;
  playerRole?: RoleId;
  reasoning?: string;
}

export interface VoteEvent extends BaseEvent {
  type: "vote";
  voterId: string;
  voterName: string;
  voterRole?: RoleId;
  targetId: string | null;
  targetName: string | null;
  reasoning?: string;
}

export interface VoteResultEvent extends BaseEvent {
  type: "vote_result";
  votes: Record<string, string[]>;
  eliminatedId: string | null;
  eliminatedName: string | null;
  isTie?: boolean;
}

export interface SeerResultEvent extends BaseEvent {
  type: "seer_result";
  seerId?: string;
  seerName?: string;
  targetId: string;
  targetName: string;
  faction?: Faction;
  isWerewolf?: boolean;
  reasoning?: string;
}

export interface WerewolfKillEvent extends BaseEvent {
  type: "werewolf_kill";
  werewolfId?: string;
  werewolfName?: string;
  targetId: string;
  targetName: string;
  selectedBy?: readonly string[];
  reasoning?: string;
}

export interface WerewolfDiscussEvent extends BaseEvent {
  type: "werewolf_discuss";
  werewolfId: string;
  werewolfName: string;
  proposedTarget?: string;
  message: string;
}

export interface WitchActionEvent extends BaseEvent {
  type: "witch_action";
  witchId?: string;
  witchName?: string;
  action: "save" | "poison" | "pass" | "none";
  targetId?: string;
  targetName?: string;
  saved?: boolean;
  savedTarget?: string;
  poisoned?: boolean;
  poisonTarget?: string;
  reasoning?: string;
}

export interface HunterRevengeEvent extends BaseEvent {
  type: "hunter_revenge";
  hunterId?: string;
  hunterName?: string;
  playerId?: string;
  playerName?: string;
  targetId: string | null;
  targetName: string | null;
  reasoning?: string;
}

export interface NightSummaryEvent extends BaseEvent {
  type: "night_summary";
  deaths?: readonly { playerId: string; playerName: string; roleId: RoleId }[];
  peacefulNight?: boolean;
  peaceful?: boolean;
}

export interface GameEndEvent extends BaseEvent {
  type: "game_end";
  winner: Faction;
  winnerDescription?: string;
  survivors?: readonly { id: string; name: string; roleId: RoleId }[];
  casualties?: readonly { id: string; name: string; roleId: RoleId }[];
}

export interface SystemEvent extends BaseEvent {
  type: "system";
  message: string;
}

// New role events
export interface CupidSelectEvent extends BaseEvent {
  type: "cupid_select";
  cupidId: string;
  cupidName: string;
  target1Id: string;
  target1Name: string;
  target2Id: string;
  target2Name: string;
  reasoning?: string;
}

export interface CoupleRevealEvent extends BaseEvent {
  type: "couple_reveal";
  player1Id: string;
  player1Name: string;
  player1Role: RoleId;
  player2Id: string;
  player2Name: string;
  player2Role: RoleId;
  isMixedFaction?: boolean;
}

export interface CoupleDeathEvent extends BaseEvent {
  type: "couple_death";
  playerId: string;
  playerName: string;
  roleId: RoleId;
  partnerId: string;
  partnerName: string;
}

export interface ThiefSwapEvent extends BaseEvent {
  type: "thief_swap";
  thiefId: string;
  thiefName: string;
  chosenRole: RoleId | null;
  availableCards?: readonly [RoleId, RoleId];
  reasoning?: string;
}

export interface LittleGirlPeekEvent extends BaseEvent {
  type: "little_girl_peek";
  playerId: string;
  playerName: string;
  peeked: boolean;
  caught?: boolean;
  sawWerewolves?: readonly string[];
  reasoning?: string;
}

export interface SheriffElectionEvent extends BaseEvent {
  type: "sheriff_election";
  winnerId: string;
  winnerName: string;
  candidates?: readonly string[];
  votes?: Record<string, number>;
}

export interface SheriffSpeechEvent extends BaseEvent {
  type: "sheriff_speech";
  speakerId: string;
  speakerName: string;
  speakerRole?: RoleId;
  message: string;
  reasoning?: string;
}

export type GameEvent =
  | GameStartEvent
  | PhaseChangeEvent
  | DeathEvent
  | DiscussionEvent
  | ListenEvent
  | VoteEvent
  | VoteResultEvent
  | SeerResultEvent
  | WerewolfKillEvent
  | WerewolfDiscussEvent
  | WitchActionEvent
  | HunterRevengeEvent
  | NightSummaryEvent
  | GameEndEvent
  | SystemEvent
  | CupidSelectEvent
  | CoupleRevealEvent
  | CoupleDeathEvent
  | ThiefSwapEvent
  | LittleGirlPeekEvent
  | SheriffElectionEvent
  | SheriffSpeechEvent;
