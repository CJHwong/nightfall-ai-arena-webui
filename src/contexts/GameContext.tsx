"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import {
  type UIGameState,
  type UIPlayer,
  type AgentDebugInfo,
  type GameSetupConfig,
  getPersonaForLocale,
} from "@/lib/types";
import { useConfig } from "./ConfigContext";

// Re-export types that components need (these are just interfaces, no runtime code)
export type {
  GameState,
  GameEvent,
  Player,
  RoleId,
  Faction,
  GamePhase,
} from "@/lib/game-types";

interface GameContextValue {
  // State
  uiState: UIGameState;

  // Actions
  startGame: (config: GameSetupConfig) => Promise<void>;
  stopGame: () => void;
  resetGame: () => void;
  selectPlayer: (playerId: string | null) => void;

  // Computed
  isSetup: boolean;
  isRunning: boolean;
}

const initialUIState: UIGameState = {
  view: "setup",
  gameState: null,
  events: [],
  players: [],
  currentSpeaker: null,
  selectedPlayerId: null,
  agentDebugHistory: [],
  isRunning: false,
  error: null,
  startTime: null,
  elapsedTime: 0,
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { apiKeys, settings, getEnabledPersonas } = useConfig();
  const [uiState, setUIState] = useState<UIGameState>(initialUIState);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sessionIdRef = useRef<string>("");

  // Timer for elapsed time
  useEffect(() => {
    if (uiState.isRunning && uiState.startTime) {
      timerRef.current = setInterval(() => {
        setUIState((prev) => ({
          ...prev,
          elapsedTime: Math.floor((Date.now() - (prev.startTime || 0)) / 1000),
        }));
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [uiState.isRunning, uiState.startTime]);

  const handleServerEvent = useCallback(
    (message: { type: string; data: unknown }) => {
      switch (message.type) {
        case "state":
          // Initial state received from server (full GameState from engine.getState())
          const state = message.data as unknown as UIGameState["gameState"];
          if (state) {
            setUIState((prev) => ({
              ...prev,
              gameState: state,
              players: state.players.map((p) => ({
                ...p,
                isSpeaking: false,
              })) as UIPlayer[],
            }));
          }
          break;

        case "event":
          // Game event received
          const event = message.data as UIGameState["events"][0];
          setUIState((prev) => {
            let currentSpeaker = prev.currentSpeaker;
            let gameState = prev.gameState;
            let players = prev.players;

            // Handle discussion event - uses speakerId
            if (event.type === "discussion") {
              const discussionEvent = event as { speakerId?: string };
              currentSpeaker = discussionEvent.speakerId || null;
            }
            // Handle phase change - update gameState.phase using 'to' property
            else if (event.type === "phase_change") {
              currentSpeaker = null;
              const phaseEvent = event as { to?: string; round?: number };
              if (gameState && phaseEvent.to) {
                gameState = {
                  ...gameState,
                  phase: phaseEvent.to as UIGameState["gameState"] extends null
                    ? never
                    : NonNullable<UIGameState["gameState"]>["phase"],
                  round: phaseEvent.round ?? gameState.round,
                };
              }
            }
            // Handle death events - update player isAlive status
            else if (event.type === "death" || event.type === "couple_death") {
              const deathEvent = event as { playerId?: string };
              if (deathEvent.playerId) {
                players = players.map((p) =>
                  p.id === deathEvent.playerId ? { ...p, isAlive: false } : p,
                );
              }
            }
            // Handle witch action - update potion status
            else if (event.type === "witch_action") {
              const witchEvent = event as {
                action?: "save" | "poison" | "pass" | "none";
                saved?: boolean;
                poisoned?: boolean;
              };
              if (gameState?.witchPotions) {
                const usedAntidote =
                  witchEvent.action === "save" || witchEvent.saved === true;
                const usedPoison =
                  witchEvent.action === "poison" ||
                  witchEvent.poisoned === true;
                if (usedAntidote || usedPoison) {
                  gameState = {
                    ...gameState,
                    witchPotions: {
                      hasAntidote: usedAntidote
                        ? false
                        : gameState.witchPotions.hasAntidote,
                      hasPoison: usedPoison
                        ? false
                        : gameState.witchPotions.hasPoison,
                    },
                  };
                }
              }
            }

            return {
              ...prev,
              events: [...prev.events, event],
              currentSpeaker,
              gameState,
              players,
            };
          });
          break;

        case "debug":
          // Debug info received
          const debugInfo = message.data as AgentDebugInfo;
          setUIState((prev) => {
            // Only update currentSpeaker for active decision types (not passive listening)
            const isActiveSpeaker = debugInfo.decisionType !== "listen";
            return {
              ...prev,
              agentDebugHistory: [...prev.agentDebugHistory, debugInfo],
              currentSpeaker: isActiveSpeaker
                ? debugInfo.agentId
                : prev.currentSpeaker,
            };
          });
          break;

        case "complete":
          // Game completed
          const result = message.data as {
            winner: string;
            state: UIGameState["gameState"];
          };
          setUIState((prev) => ({
            ...prev,
            isRunning: false,
            gameState: result.state,
          }));
          break;

        case "error":
          // Error occurred
          const error = message.data as { message: string };
          setUIState((prev) => ({
            ...prev,
            isRunning: false,
            error: error.message,
          }));
          break;
      }
    },
    [],
  );

  const startGame = useCallback(
    async (config: GameSetupConfig) => {
      // Generate session ID
      sessionIdRef.current = `game-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      // Create abort controller
      abortControllerRef.current = new AbortController();

      // Filter role distribution to only include roles with count > 0
      const filteredRoleDistribution = Object.fromEntries(
        Object.entries(config.roleDistribution).filter(
          ([, count]) => count > 0,
        ),
      ) as Record<string, number>;

      // Build persona config - select the right locale-specific persona
      const enabledPersonas = getEnabledPersonas();
      const personas = enabledPersonas.map((p) => {
        const persona = getPersonaForLocale(p, config.locale);
        return {
          styleLabel: persona.styleLabel,
          voiceRules: [...persona.voiceRules],
          temperament: persona.temperament,
          exampleLines: persona.exampleLines
            ? [...persona.exampleLines]
            : undefined,
          forbiddenPhrases: persona.forbiddenPhrases
            ? [...persona.forbiddenPhrases]
            : undefined,
        };
      });

      // Build request config
      // Always use persona assignment (default to "random" if "none" was stored)
      const effectivePersonaAssignment =
        settings.personaAssignment === "none"
          ? "random"
          : settings.personaAssignment;

      const requestConfig = {
        locale: config.locale,
        playerCount: config.playerCount,
        playerNames: config.playerNames,
        roleDistribution: filteredRoleDistribution,
        discussionRounds: config.discussionRounds,
        models: config.models.map((m) => ({
          provider: m.provider,
          model: m.model,
          apiKey: m.provider === "openai" ? apiKeys.openai : undefined,
          baseUrl: m.provider === "ollama" ? apiKeys.ollamaBaseUrl : undefined,
        })),
        modelAssignment: config.modelAssignment,
        personaAssignment: effectivePersonaAssignment,
        personas: personas.length > 0 ? personas : undefined,
      };

      setUIState((prev) => ({
        ...prev,
        view: "game",
        isRunning: true,
        error: null,
        startTime: Date.now(),
        elapsedTime: 0,
        events: [],
        agentDebugHistory: [],
        selectedPlayerId: null,
      }));

      try {
        const response = await fetch("/api/game", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "start",
            sessionId: sessionIdRef.current,
            config: requestConfig,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("No response body");
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                handleServerEvent(data);
              } catch (e) {
                console.error("Failed to parse SSE data:", e);
              }
            }
          }
        }
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          // Game was stopped by user
          return;
        }
        console.error("Game error:", error);
        setUIState((prev) => ({
          ...prev,
          isRunning: false,
          error: error instanceof Error ? error.message : "Unknown error",
        }));
      }
    },
    [
      apiKeys,
      settings.personaAssignment,
      getEnabledPersonas,
      handleServerEvent,
    ],
  );

  const stopGame = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Also notify server
    if (sessionIdRef.current) {
      try {
        await fetch("/api/game", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "stop",
            sessionId: sessionIdRef.current,
          }),
        });
      } catch {
        // Ignore errors when stopping
      }
    }

    setUIState((prev) => ({
      ...prev,
      isRunning: false,
    }));
  }, []);

  const resetGame = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setUIState(initialUIState);
  }, []);

  const selectPlayer = useCallback((playerId: string | null) => {
    setUIState((prev) => ({
      ...prev,
      selectedPlayerId: playerId,
    }));
  }, []);

  return (
    <GameContext.Provider
      value={{
        uiState,
        startGame,
        stopGame,
        resetGame,
        selectPlayer,
        isSetup: uiState.view === "setup",
        isRunning: uiState.isRunning,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
