// Local storage utilities for persisting API keys and settings

import type { ConfiguredModel, PersonaPreset } from "./types";
import type { RoleId } from "./game-types";

const STORAGE_KEYS = {
  API_KEYS: "nightfall-api-keys",
  GAME_SETTINGS: "nightfall-game-settings",
  MODEL_CONFIG: "nightfall-model-config",
  PERSONA_CONFIG: "nightfall-persona-config",
} as const;

export interface StoredApiKeys {
  openai?: string;
}

export interface StoredGameSettings {
  locale: "en" | "zh-TW";
  playerCount: number;
  discussionRounds: number;
  selectedPreset?: string;
  roleDistribution: Record<RoleId, number>;
  selectedModels: string[];
  providerQualifiedModels?: boolean;
  modelAssignment: "random" | "round-robin" | "teams";
  personaAssignment: "none" | "random" | "round-robin";
}

// API Keys
export function getStoredApiKeys(): StoredApiKeys {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.API_KEYS);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function setStoredApiKeys(keys: StoredApiKeys): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(keys));
  } catch (e) {
    console.error("Failed to save API keys:", e);
  }
}

export function clearStoredApiKeys(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.API_KEYS);
}

// Game Settings
export function getStoredGameSettings(): StoredGameSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GAME_SETTINGS);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setStoredGameSettings(settings: StoredGameSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.GAME_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error("Failed to save game settings:", e);
  }
}

// Mask API key for display (show first 4 and last 4 chars)
export function maskApiKey(key: string): string {
  if (key.length <= 12) return "••••••••";
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

// Model Configuration
export interface StoredModelConfig {
  models: ConfiguredModel[];
}

export function getStoredModelConfig(): StoredModelConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MODEL_CONFIG);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setStoredModelConfig(config: StoredModelConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.MODEL_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save model config:", e);
  }
}

export function clearStoredModelConfig(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.MODEL_CONFIG);
}

// Persona Configuration
export interface StoredPersonaConfig {
  personas: PersonaPreset[];
}

export function getStoredPersonaConfig(): StoredPersonaConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PERSONA_CONFIG);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setStoredPersonaConfig(config: StoredPersonaConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.PERSONA_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save persona config:", e);
  }
}

export function clearStoredPersonaConfig(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.PERSONA_CONFIG);
}
