import { NextRequest } from "next/server";
import {
  createGameEngine,
  type GameConfig,
  type LLMProviderConfig,
  type GameEvent,
} from "nightfall-ai-arena";

// Define persona types inline since they're not exported from the main package
interface Persona {
  readonly styleLabel: string;
  readonly voiceRules: readonly string[];
  readonly temperament?: "aggressive" | "passive" | "balanced";
  readonly exampleLines?: readonly string[];
  readonly forbiddenPhrases?: readonly string[];
}

type PersonaAssignmentConfig =
  | { type: "none" }
  | { type: "random" | "round-robin"; pool: readonly Persona[] };

// Store active game sessions (in production, use Redis or similar)
const activeSessions = new Map<string, AbortController>();

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { action, sessionId, config } = body;

  if (action === "start") {
    return startGame(config, sessionId);
  } else if (action === "stop") {
    return stopGame(sessionId);
  }

  return Response.json({ error: "Unknown action" }, { status: 400 });
}

async function startGame(
  config: {
    locale: "en" | "zh-TW";
    playerCount: number;
    playerNames: string[];
    roleDistribution: Record<string, number>;
    discussionRounds: number;
    models: Array<{
      provider: "openai" | "ollama";
      model: string;
      apiKey?: string;
      baseUrl?: string;
    }>;
    modelAssignment: "random" | "round-robin" | "teams";
    personaAssignment?: "none" | "random" | "round-robin";
    personas?: Array<{
      styleLabel: string;
      voiceRules: string[];
      temperament?: "aggressive" | "passive" | "balanced";
      exampleLines?: string[];
      forbiddenPhrases?: string[];
    }>;
  },
  sessionId: string,
) {
  // Create abort controller for this session
  const abortController = new AbortController();
  activeSessions.set(sessionId, abortController);

  // Create the stream
  const encoder = new TextEncoder();
  let controllerClosed = false;

  // Safe enqueue that checks if controller is still open
  const safeEnqueue = (
    controller: ReadableStreamDefaultController,
    data: string,
  ) => {
    if (!controllerClosed) {
      try {
        controller.enqueue(encoder.encode(data));
      } catch {
        controllerClosed = true;
      }
    }
  };

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Build LLM configs
        const llmConfigs: LLMProviderConfig[] = config.models.map((m) => {
          if (m.provider === "openai") {
            return {
              type: "openai" as const,
              model: m.model,
              apiKey: m.apiKey || "",
            };
          } else {
            return {
              type: "ollama" as const,
              model: m.model,
              baseUrl: m.baseUrl || "http://localhost:11434",
            };
          }
        });

        // Build game config
        const gameConfig: GameConfig = {
          locale: config.locale,
          playerCount: config.playerCount,
          roleDistribution: config.roleDistribution,
          discussionRounds: config.discussionRounds,
        };

        // Build persona assignment config - always assign personas if available
        let personaAssignment: PersonaAssignmentConfig | undefined;
        if (config.personas && config.personas.length > 0) {
          const pool: Persona[] = config.personas.map((p) => ({
            styleLabel: p.styleLabel,
            voiceRules: p.voiceRules,
            temperament: p.temperament,
            exampleLines: p.exampleLines,
            forbiddenPhrases: p.forbiddenPhrases,
          }));
          // Default to "random" if not specified or "none"
          const assignmentType =
            config.personaAssignment && config.personaAssignment !== "none"
              ? config.personaAssignment
              : "random";
          personaAssignment = {
            type: assignmentType,
            pool,
          };
        }

        // Create engine
        const engine = createGameEngine({
          config: gameConfig,
          playerNames: config.playerNames.slice(0, config.playerCount),
          modelAssignment: {
            type: config.modelAssignment,
            models: llmConfigs,
          },
          personaAssignment,
          onDebug: (info) => {
            // Send debug info as SSE event
            const event = {
              type: "debug",
              data: {
                agentId: info.agentId,
                agentName: info.agentName,
                roleId: info.roleId,
                decisionType: info.decisionType,
                timestamp: Date.now(),
              },
            };
            safeEnqueue(controller, `data: ${JSON.stringify(event)}\n\n`);
          },
          decisionTimeoutMs: 120000,
        });

        // Subscribe to game events
        engine.subscribe((event: GameEvent) => {
          safeEnqueue(
            controller,
            `data: ${JSON.stringify({ type: "event", data: event })}\n\n`,
          );
        });

        // Send initial state
        const initialState = engine.getState();
        safeEnqueue(
          controller,
          `data: ${JSON.stringify({ type: "state", data: initialState })}\n\n`,
        );

        // Run the game
        const winner = await engine.run();

        // Send final state
        const finalState = engine.getState();
        safeEnqueue(
          controller,
          `data: ${JSON.stringify({ type: "complete", data: { winner, state: finalState } })}\n\n`,
        );

        if (!controllerClosed) {
          controllerClosed = true;
          controller.close();
        }
      } catch (error) {
        console.error("Game error:", error);
        safeEnqueue(
          controller,
          `data: ${JSON.stringify({
            type: "error",
            data: {
              message: error instanceof Error ? error.message : "Unknown error",
            },
          })}\n\n`,
        );
        if (!controllerClosed) {
          controllerClosed = true;
          controller.close();
        }
      } finally {
        activeSessions.delete(sessionId);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

async function stopGame(sessionId: string) {
  const abortController = activeSessions.get(sessionId);
  if (abortController) {
    abortController.abort();
    activeSessions.delete(sessionId);
    return Response.json({ success: true });
  }
  return Response.json({ error: "Session not found" }, { status: 404 });
}
