"use client";

import { useState } from "react";
import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { getRoleEmoji, getRoleColor } from "@/lib/types";
import type { Player } from "@/lib/game-types";
import type { UITranslations } from "@/lib/i18n";
import { ChevronDown, ChevronRight } from "lucide-react";

export function PlayerRoster() {
  const { uiState, selectPlayer } = useGame();
  const { t } = useLocale();
  const { players, currentSpeaker, selectedPlayerId, gameState } = uiState;
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (players.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-[var(--text-disabled)]">
        {t.common.noPlayers}
      </div>
    );
  }

  const toggleExpand = (playerId: string) => {
    setExpandedId(expandedId === playerId ? null : playerId);
  };

  return (
    <div className="flex-1 flex flex-col gap-3 min-h-0">
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          {t.game.villageRoster}
        </h3>
        <div className="flex gap-4">
          <Legend color="green" label={t.legend.villagerTeam} />
          <Legend color="red" label={t.legend.werewolfTeam} />
          <Legend color="gray" label={t.legend.eliminated} />
        </div>
      </div>

      {/* Player List */}
      <div className="flex-1 overflow-auto">
        <div className="flex flex-col border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          {players.map((player, idx) => (
            <PlayerRow
              key={player.id}
              player={player}
              isSpeaking={player.id === currentSpeaker}
              isSelected={player.id === selectedPlayerId}
              isExpanded={player.id === expandedId}
              isLast={idx === players.length - 1}
              onSelect={() => {
                selectPlayer(player.id === selectedPlayerId ? null : player.id);
              }}
              onToggleExpand={() => toggleExpand(player.id)}
              witchPotions={
                player.roleId === "witch" ? gameState?.witchPotions : undefined
              }
              t={t}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const colors: Record<string, string> = {
    green: "bg-[var(--green-success)]",
    red: "bg-[var(--red-error)]",
    gray: "bg-[var(--text-placeholder)]",
  };
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${colors[color]}`} />
      <span className="text-[10px] text-[var(--text-disabled)]">{label}</span>
    </div>
  );
}

interface PlayerRowProps {
  player: Player;
  isSpeaking: boolean;
  isSelected: boolean;
  isExpanded: boolean;
  isLast: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  witchPotions?: { hasAntidote: boolean; hasPoison: boolean };
  t: UITranslations;
}

function PlayerRow({
  player,
  isSpeaking,
  isSelected,
  isExpanded,
  isLast,
  onSelect,
  onToggleExpand,
  witchPotions,
  t,
}: PlayerRowProps) {
  const eliminated = !player.isAlive;
  const color = getRoleColor(player.roleId);
  const icon = eliminated ? "💀" : getRoleEmoji(player.roleId);
  const roleName =
    t.roles[player.roleId as keyof typeof t.roles] || player.roleId;

  // Truncate model name
  const shortModel = truncateModel(player.model);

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

  const getBgClass = () => {
    if (isSelected) return "bg-[var(--purple-tint)]";
    if (isSpeaking) return "bg-[var(--orange-tint)]";
    if (eliminated) return "bg-[var(--bg-page)] opacity-60";
    return "bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]";
  };

  const getBorderClass = () => {
    if (isSelected) return "border-l-2 border-l-[var(--purple-primary)]";
    if (isSpeaking) return "border-l-2 border-l-[var(--orange-primary)]";
    return "";
  };

  return (
    <div
      className={`${!isLast ? "border-b border-[var(--border-subtle)]" : ""}`}
    >
      {/* Main Row */}
      <div
        className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${getBgClass()} ${getBorderClass()}`}
        onClick={onSelect}
      >
        {/* Expand Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
          className="w-5 h-5 flex items-center justify-center text-[var(--text-disabled)] hover:text-[var(--text-secondary)] shrink-0"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {/* Avatar */}
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 ${
            eliminated
              ? "bg-[var(--bg-interactive)]"
              : `bg-gradient-to-br ${gradients[color] || gradients.gray}`
          }`}
        >
          {icon}
        </div>

        {/* Name */}
        <span
          className={`font-medium text-sm min-w-[60px] ${
            eliminated
              ? "text-[var(--text-placeholder)]"
              : "text-[var(--text-primary)]"
          }`}
        >
          {player.name}
        </span>

        {/* Role */}
        <span
          className={`text-xs font-medium min-w-[50px] ${
            eliminated
              ? "text-[var(--text-placeholder)]"
              : roleColors[color] || roleColors.gray
          }`}
        >
          {roleName}
        </span>

        {/* Model */}
        <span
          className="text-xs text-[var(--text-disabled)] flex-1 truncate"
          title={player.model}
        >
          {shortModel}
        </span>

        {/* Status Badges - placed before persona to avoid UI jumping */}
        <div className="flex gap-1.5 shrink-0 min-w-[70px] justify-end">
          {isSelected && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--purple-primary)] text-[9px] font-semibold text-white">
              {t.game.viewing}
            </span>
          )}
          {isSpeaking && !isSelected && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--orange-primary)] text-[9px] font-semibold text-white flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {t.game.speaking}
            </span>
          )}
          {eliminated && (
            <span className="px-2 py-0.5 rounded-full bg-[var(--bg-interactive)] text-[9px] font-semibold text-[var(--text-disabled)]">
              {t.game.eliminated}
            </span>
          )}
        </div>

        {/* Witch Potions - only show if at least one potion remains */}
        {witchPotions &&
          !eliminated &&
          (witchPotions.hasAntidote || witchPotions.hasPoison) && (
            <div className="flex gap-1 shrink-0">
              {witchPotions.hasAntidote && <span className="text-xs">🧪</span>}
              {witchPotions.hasPoison && <span className="text-xs">☠️</span>}
            </div>
          )}

        {/* Persona Tag */}
        {player.persona && !eliminated && (
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
              player.persona.temperament === "aggressive"
                ? "bg-[var(--red-tint)] text-[var(--red-error)]"
                : player.persona.temperament === "passive"
                  ? "bg-[var(--green-tint)] text-[var(--green-success)]"
                  : "bg-[var(--purple-tint)] text-[var(--purple-primary)]"
            }`}
          >
            {t.personaLabels[
              player.persona.styleLabel as keyof typeof t.personaLabels
            ] || player.persona.styleLabel}
          </span>
        )}
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div
          className={`px-3 py-3 border-t border-[var(--border-subtle)] ${
            isSelected ? "bg-[var(--purple-tint)]/50" : "bg-[var(--bg-page)]"
          }`}
        >
          <div className="ml-8 grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>
              <span className="text-[var(--text-disabled)]">
                {t.game.model || "Model"}:
              </span>
              <span className="ml-2 text-[var(--text-secondary)] font-mono">
                {player.model}
              </span>
            </div>
            <div>
              <span className="text-[var(--text-disabled)]">
                {t.game.faction || "Faction"}:
              </span>
              <span
                className={`ml-2 font-medium ${
                  player.faction === "werewolf"
                    ? "text-[var(--red-error)]"
                    : "text-[var(--green-success)]"
                }`}
              >
                {player.faction === "werewolf"
                  ? t.factions.werewolf
                  : t.factions.villager}
              </span>
            </div>
            {player.persona && (
              <>
                <div>
                  <span className="text-[var(--text-disabled)]">
                    {t.game.persona || "Persona"}:
                  </span>
                  <span className="ml-2 text-[var(--text-secondary)]">
                    {t.personaLabels[
                      player.persona.styleLabel as keyof typeof t.personaLabels
                    ] || player.persona.styleLabel}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-disabled)]">
                    {t.game.temperament || "Style"}:
                  </span>
                  <span
                    className={`ml-2 ${
                      player.persona.temperament === "aggressive"
                        ? "text-[var(--red-error)]"
                        : player.persona.temperament === "passive"
                          ? "text-[var(--green-success)]"
                          : "text-[var(--purple-primary)]"
                    }`}
                  >
                    {player.persona.temperament}
                  </span>
                </div>
              </>
            )}
            <div>
              <span className="text-[var(--text-disabled)]">
                {t.game.status || "Status"}:
              </span>
              <span
                className={`ml-2 ${player.isAlive ? "text-[var(--green-success)]" : "text-[var(--red-error)]"}`}
              >
                {player.isAlive ? t.game.alive || "Alive" : t.game.eliminated}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function truncateModel(model: string): string {
  // Remove common suffixes and prefixes for cleaner display
  let short = model
    .replace(/:latest$/, "")
    .replace(/-cloud$/, "")
    .replace(/^openai\//, "")
    .replace(/^ollama\//, "");

  // If still too long, truncate
  if (short.length > 18) {
    short = short.slice(0, 16) + "…";
  }

  return short;
}
