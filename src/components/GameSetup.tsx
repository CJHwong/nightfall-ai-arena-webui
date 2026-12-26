"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useConfig } from "@/contexts/ConfigContext";
import { useGame } from "@/contexts/GameContext";
import { useLocale } from "@/contexts/LocaleContext";
import { SettingsPanel } from "./SettingsPanel";
import {
  ROLE_PRESETS,
  getPresetName,
  getDefaultPlayerNames,
  type GameSetupConfig,
  getRoleEmoji,
} from "@/lib/types";
import type { RoleId } from "@/lib/game-types";
import {
  Settings,
  Play,
  Users,
  Cpu,
  RotateCcw,
  Layers,
  Minus,
  Plus,
  User,
} from "lucide-react";

const ALL_ROLES: RoleId[] = [
  "werewolf",
  "villager",
  "seer",
  "witch",
  "hunter",
  "cupid",
  "thief",
  "little_girl",
];

// Roles that must be unique (max 1) to avoid breaking game mechanics
const UNIQUE_ROLES: Set<RoleId> = new Set([
  "seer",
  "witch",
  "hunter",
  "cupid",
  "thief",
  "little_girl",
]);

export function GameSetup() {
  const {
    settings,
    updateSettings,
    hasRequiredKeys,
    selection,
    validateConfig,
    apiKeys,
    getEnabledModels,
    getEnabledPersonas,
  } = useConfig();
  const enabledModels = getEnabledModels();
  const enabledPersonas = getEnabledPersonas();
  const { startGame } = useGame();
  const { t, locale } = useLocale();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [playerNames, setPlayerNames] = useState<string[]>(
    getDefaultPlayerNames(settings.locale).slice(0, settings.playerCount),
  );
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate total roles
  const totalRoles = useMemo(() => {
    if (!settings.roleDistribution) return 0;
    return Object.values(settings.roleDistribution).reduce(
      (sum, count) => sum + count,
      0,
    );
  }, [settings.roleDistribution]);

  const rolesMatch = totalRoles === settings.playerCount;

  // Track previous locale to detect locale changes
  const prevLocaleRef = useRef(settings.locale);

  // Update player names when count or locale changes
  // This effect intentionally syncs derived state with user-editable state
  useEffect(() => {
    const localeChanged = prevLocaleRef.current !== settings.locale;
    prevLocaleRef.current = settings.locale;

    const defaultNames = getDefaultPlayerNames(settings.locale);

    if (localeChanged) {
      // Locale changed - reset all names to new locale defaults
      setPlayerNames(defaultNames.slice(0, settings.playerCount));
    } else {
      // Only player count changed - extend or truncate
      setPlayerNames((prev) => {
        if (prev.length < settings.playerCount) {
          return [
            ...prev,
            ...defaultNames.slice(prev.length, settings.playerCount),
          ];
        }
        return prev.slice(0, settings.playerCount);
      });
    }
  }, [settings.playerCount, settings.locale]);

  const handleStartGame = async () => {
    const validation = validateConfig();
    if (!validation.valid) {
      setError(validation.errors.join(", "));
      return;
    }

    setIsStarting(true);
    setError(null);

    try {
      const config: GameSetupConfig = {
        locale: settings.locale,
        playerCount: settings.playerCount,
        playerNames,
        roleDistribution: settings.roleDistribution,
        discussionRounds: settings.discussionRounds,
        models: selection.models,
        modelAssignment: settings.modelAssignment,
      };

      await startGame(config);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start game");
      setIsStarting(false);
    }
  };

  const toggleModel = (modelId: string) => {
    const current = settings.selectedModels || [];
    if (current.includes(modelId)) {
      if (current.length > 1 || selection.unavailable.includes(modelId)) {
        updateSettings({
          selectedModels: current.filter((m) => m !== modelId),
        });
      }
    } else {
      updateSettings({ selectedModels: [...current, modelId] });
    }
  };

  const updateRoleCount = (roleId: RoleId, delta: number) => {
    const current = settings.roleDistribution?.[roleId] ?? 0;
    const maxCount = UNIQUE_ROLES.has(roleId) ? 1 : settings.playerCount;
    const newCount = Math.max(0, Math.min(maxCount, current + delta));
    updateSettings({
      roleDistribution: {
        ...settings.roleDistribution,
        [roleId]: newCount,
      },
      selectedPreset: undefined, // Clear preset when manually editing
    });
  };

  const applyPreset = (preset: (typeof ROLE_PRESETS)[0]) => {
    updateSettings({
      selectedPreset: preset.id,
      playerCount: preset.playerCount,
      roleDistribution: { ...preset.distribution },
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center p-4 lg:p-6">
      <div className="w-full max-w-[1400px]">
        {/* Compact Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)] flex items-center justify-center text-2xl shadow-[0_0_20px_#FF5C0060]">
              🐺
            </div>
            <div>
              <h1 className="font-display text-2xl lg:text-3xl text-[var(--text-primary)] tracking-tight">
                {t.appTitle}
              </h1>
              <p className="text-xs text-[var(--text-disabled)]">
                {t.appArena}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--purple-primary)] hover:text-[var(--purple-primary)] transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className="font-medium text-sm hidden sm:inline">
              {t.ui.settingsButton}
            </span>
            {!hasRequiredKeys && (
              <span className="w-2 h-2 rounded-full bg-[var(--red-error)]" />
            )}
          </button>
        </div>

        {/* Main Setup Grid - 4 columns on large screens */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Column 1: Game Settings (consolidated) */}
          <div className="flex flex-col gap-4">
            {/* Game Settings Card */}
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-1">
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-[var(--purple-primary)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.setup.gameSettingsTitle}
                </h2>
              </div>

              {/* Player Count */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {t.setup.playerCount}
                  </span>
                  <span className="text-[10px] text-[var(--text-disabled)]">
                    {t.setup.playerCountHint}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() =>
                      updateSettings({
                        playerCount: Math.max(6, settings.playerCount - 1),
                      })
                    }
                    disabled={settings.playerCount <= 6}
                    className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-display text-3xl text-[var(--text-primary)]">
                    {settings.playerCount}
                  </span>
                  <button
                    onClick={() =>
                      updateSettings({
                        playerCount: Math.min(10, settings.playerCount + 1),
                      })
                    }
                    disabled={settings.playerCount >= 10}
                    className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-[var(--border-subtle)] my-4" />

              {/* Discussion Rounds */}
              <div className="mb-5">
                <span className="text-xs text-[var(--text-secondary)] block mb-2">
                  {t.setup.discussionRounds}
                </span>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() =>
                      updateSettings({
                        discussionRounds: Math.max(
                          1,
                          settings.discussionRounds - 1,
                        ),
                      })
                    }
                    className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] transition-colors text-sm"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-display text-2xl text-[var(--text-primary)]">
                    {settings.discussionRounds}
                  </span>
                  <button
                    onClick={() =>
                      updateSettings({
                        discussionRounds: Math.min(
                          3,
                          settings.discussionRounds + 1,
                        ),
                      })
                    }
                    className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] transition-colors text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-[var(--border-subtle)] my-4" />

              {/* Language */}
              <div>
                <span className="text-xs text-[var(--text-secondary)] block mb-2">
                  {t.setup.language}
                </span>
                <div className="flex gap-2">
                  {(["en", "zh-TW"] as const).map((loc) => (
                    <button
                      key={loc}
                      onClick={() => updateSettings({ locale: loc })}
                      className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        settings.locale === loc
                          ? "bg-[var(--orange-primary)] text-white"
                          : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]"
                      }`}
                    >
                      {loc === "en" ? "English" : "繁體中文"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Role Distribution */}
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-1">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[var(--orange-primary)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.setup.roleDistribution}
                  </h2>
                </div>
                <div
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    rolesMatch
                      ? "bg-[var(--green-tint)] text-[var(--green-success)]"
                      : "bg-[var(--red-tint)] text-[var(--red-error)]"
                  }`}
                >
                  {totalRoles}/{settings.playerCount}
                </div>
              </div>

              {/* Quick Presets */}
              <div className="mb-3">
                <p className="text-[10px] text-[var(--text-disabled)] mb-1.5">
                  {t.setup.presets}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ROLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all text-center ${
                        settings.selectedPreset === preset.id
                          ? "bg-[var(--orange-primary)] text-white"
                          : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]"
                      }`}
                    >
                      {getPresetName(preset, locale)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Role Editor */}
              <div className="flex flex-col gap-1.5">
                {ALL_ROLES.map((roleId) => {
                  const count = settings.roleDistribution?.[roleId] ?? 0;
                  const isWerewolf = roleId === "werewolf";
                  const isUnique = UNIQUE_ROLES.has(roleId);
                  const atMaxCount = isUnique && count >= 1;
                  return (
                    <div
                      key={roleId}
                      className={`flex items-center justify-between p-1.5 rounded-lg ${
                        count > 0
                          ? isWerewolf
                            ? "bg-[var(--red-tint)]"
                            : "bg-[var(--green-tint)]"
                          : "bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{getRoleEmoji(roleId)}</span>
                        <span className="text-xs text-[var(--text-primary)]">
                          {t.roles[roleId]}
                        </span>
                        {isUnique && (
                          <span className="text-[9px] text-[var(--text-disabled)]">
                            (max 1)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => updateRoleCount(roleId, -1)}
                          disabled={count <= 0}
                          className="w-5 h-5 rounded bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-[10px]"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-mono text-[var(--text-primary)]">
                          {count}
                        </span>
                        <button
                          onClick={() => updateRoleCount(roleId, 1)}
                          disabled={atMaxCount}
                          className="w-5 h-5 rounded bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-[10px]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!rolesMatch && (
                <p className="mt-2 text-[10px] text-[var(--red-error)]">
                  {totalRoles} {t.setup.rolesMismatch} {settings.playerCount}
                </p>
              )}
            </div>
          </div>

          {/* Column 3: Models + Assignments + Personas */}
          <div className="flex flex-col gap-4">
            {/* Model Selection */}
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-[var(--purple-primary)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.setup.models}
                </h2>
              </div>
              <div className="flex flex-col gap-1.5 flex-1 overflow-y-auto min-h-[120px] max-h-[280px]">
                {enabledModels.length === 0 ? (
                  <p className="text-xs text-[var(--text-disabled)] py-2 text-center">
                    {t.setup.configureModelsHint}
                  </p>
                ) : (
                  enabledModels.map((model) => {
                    const isSelected = settings.selectedModels?.includes(
                      model.id,
                    );
                    const isOpenAI = model.provider === "openai";
                    const needsKey = isOpenAI && !apiKeys.openai;
                    return (
                      <button
                        key={model.id}
                        onClick={() => toggleModel(model.id)}
                        aria-pressed={isSelected}
                        disabled={needsKey && !isSelected}
                        className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                          isSelected
                            ? "bg-[var(--purple-tint)] border-[var(--purple-primary)]"
                            : needsKey
                              ? "bg-[var(--bg-page)] border-[var(--border-subtle)] opacity-50 cursor-not-allowed"
                              : "bg-[var(--bg-elevated)] border-[var(--border-default)] hover:border-[var(--border-default)]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected
                                ? "bg-[var(--purple-primary)]"
                                : "bg-[var(--text-placeholder)]"
                            }`}
                          />
                          <span className="text-xs font-medium text-[var(--text-primary)]">
                            {model.name}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            isOpenAI
                              ? "bg-[var(--green-tint)] text-[var(--green-success)]"
                              : "bg-[var(--orange-tint)] text-[var(--orange-primary)]"
                          }`}
                        >
                          {model.provider}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
              {selection.unavailable.length > 0 && (
                <div
                  role="alert"
                  className="mt-2 text-xs text-[var(--red-error)]"
                >
                  <p>{t.setup.unavailableModels}</p>
                  {selection.unavailable.map((id) => (
                    <button
                      key={id}
                      onClick={() => toggleModel(id)}
                      className="block break-all underline py-1"
                    >
                      {t.modelManagement.remove} {id.replace(/^legacy:/, "")}
                    </button>
                  ))}
                </div>
              )}
              {!hasRequiredKeys && (
                <p className="mt-2 text-[10px] text-[var(--red-error)]">
                  {t.setup.setupKeysHint}
                </p>
              )}
            </div>

            {/* Model Assignment */}
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4 text-[var(--yellow-warning)]" />
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.setup.modelAssignment}
                </h2>
              </div>
              <div className="flex gap-1.5">
                {(["random", "round-robin", "teams"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => updateSettings({ modelAssignment: type })}
                    className={`flex-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                      settings.modelAssignment === type
                        ? "bg-[var(--yellow-warning)] text-black"
                        : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)]"
                    }`}
                  >
                    {type === "random"
                      ? t.setup.random
                      : type === "round-robin"
                        ? t.setup.roundRobin
                        : t.setup.teams}
                  </button>
                ))}
              </div>
            </div>

            {/* Persona Assignment */}
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[var(--purple-primary)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.personaManagement.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSettingsOpen(true)}
                  className="text-[10px] text-[var(--purple-primary)] hover:underline"
                >
                  {t.ui.edit}
                </button>
              </div>
              <div className="flex gap-1.5">
                {(["random", "round-robin"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => updateSettings({ personaAssignment: type })}
                    disabled={enabledPersonas.length === 0}
                    className={`flex-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                      settings.personaAssignment === type
                        ? "bg-[var(--purple-primary)] text-white"
                        : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] disabled:opacity-50 disabled:cursor-not-allowed"
                    }`}
                  >
                    {type === "random"
                      ? t.personaManagement.random
                      : t.personaManagement.roundRobin}
                  </button>
                ))}
              </div>
              {enabledPersonas.length > 0 && (
                <p className="mt-1.5 text-[10px] text-[var(--text-disabled)]">
                  {enabledPersonas.length} {t.setup.personasCanRepeat}
                </p>
              )}
            </div>
          </div>

          {/* Column 4: Player Names + Start Button */}
          <div className="flex flex-col gap-4">
            {/* Player Names */}
            <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-1">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[var(--green-success)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.setup.playerNames}
                  </h2>
                </div>
                <button
                  onClick={() =>
                    setPlayerNames(
                      getDefaultPlayerNames(settings.locale).slice(
                        0,
                        settings.playerCount,
                      ),
                    )
                  }
                  className="text-[10px] text-[var(--text-disabled)] hover:text-[var(--text-secondary)] transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {playerNames.map((name, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={name}
                    onChange={(e) => {
                      const newNames = [...playerNames];
                      newNames[idx] = e.target.value;
                      setPlayerNames(newNames);
                    }}
                    className="px-2 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--orange-primary)] transition-colors"
                  />
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-[var(--red-tint)] border border-[var(--red-error)] text-[var(--red-error)] text-xs">
                {error}
              </div>
            )}

            {/* Start Button */}
            <button
              onClick={handleStartGame}
              disabled={
                !selection.models.length ||
                !hasRequiredKeys ||
                isStarting ||
                !rolesMatch
              }
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)] text-white font-semibold text-sm shadow-[0_0_20px_#FF5C0040] hover:shadow-[0_0_30px_#FF5C0060] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isStarting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t.ui.starting}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{t.setup.startGame}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
