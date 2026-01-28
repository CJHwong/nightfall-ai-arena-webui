/**
 * Model discovery utilities for fetching available models from providers
 */

import type { ConfiguredModel } from "./types";

// OpenAI model ID patterns for chat-capable models
const OPENAI_CHAT_PATTERNS = [/^gpt-4/, /^gpt-3\.5/, /^o1/, /^o3/, /^chatgpt/];

// OpenAI model patterns to exclude (non-chat models)
const OPENAI_EXCLUDE_PATTERNS = [
  /^whisper/,
  /^tts/,
  /^dall-e/,
  /^text-embedding/,
  /^babbage/,
  /^davinci/,
  /realtime/,
  /audio/,
];

interface OpenAIModel {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

interface OpenAIModelsResponse {
  object: string;
  data: OpenAIModel[];
}

interface OllamaModel {
  name: string;
  model: string;
  modified_at: string;
  size: number;
  digest: string;
  details?: {
    format: string;
    family: string;
    parameter_size: string;
    quantization_level: string;
  };
}

interface OllamaTagsResponse {
  models: OllamaModel[];
}

/**
 * Check if an OpenAI model ID is a chat-capable model
 */
function isOpenAIChatModel(modelId: string): boolean {
  const lowerModelId = modelId.toLowerCase();

  // Check exclusions first
  if (OPENAI_EXCLUDE_PATTERNS.some((pattern) => pattern.test(lowerModelId))) {
    return false;
  }

  // Check inclusions
  return OPENAI_CHAT_PATTERNS.some((pattern) => pattern.test(lowerModelId));
}

/**
 * Generate a display name for an OpenAI model
 */
function getOpenAIDisplayName(modelId: string): string {
  // Common model name mappings
  const displayNames: Record<string, string> = {
    "gpt-4o": "GPT-4o",
    "gpt-4o-mini": "GPT-4o Mini",
    "gpt-4-turbo": "GPT-4 Turbo",
    "gpt-4-turbo-preview": "GPT-4 Turbo Preview",
    "gpt-4": "GPT-4",
    "gpt-3.5-turbo": "GPT-3.5 Turbo",
    o1: "o1",
    "o1-mini": "o1 Mini",
    "o1-preview": "o1 Preview",
    "o3-mini": "o3 Mini",
    "chatgpt-4o-latest": "ChatGPT-4o Latest",
  };

  if (displayNames[modelId]) {
    return displayNames[modelId];
  }

  // Default: capitalize and clean up the model ID
  return modelId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Fetch available models from OpenAI API
 */
export async function fetchOpenAIModels(
  apiKey: string,
): Promise<ConfiguredModel[]> {
  const response = await fetch("https://api.openai.com/v1/models", {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${errorText}`);
  }

  const data: OpenAIModelsResponse = await response.json();

  // Filter to chat-capable models and transform
  const chatModels = data.data
    .filter((model) => isOpenAIChatModel(model.id))
    .map(
      (model): ConfiguredModel => ({
        id: `openai:${model.id}`,
        provider: "openai",
        model: model.id,
        name: getOpenAIDisplayName(model.id),
        enabled: true,
        isCustom: false,
      }),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return chatModels;
}

/**
 * Generate a display name for an Ollama model
 */
function getOllamaDisplayName(modelName: string): string {
  // Strip :latest suffix
  const name = modelName.replace(/:latest$/, "");

  // Common model name mappings
  const displayNames: Record<string, string> = {
    "llama3.2": "Llama 3.2",
    "llama3.1": "Llama 3.1",
    llama3: "Llama 3",
    llama2: "Llama 2",
    mistral: "Mistral",
    mixtral: "Mixtral",
    codellama: "Code Llama",
    "qwen2.5": "Qwen 2.5",
    qwen2: "Qwen 2",
    qwen: "Qwen",
    phi3: "Phi-3",
    phi: "Phi",
    gemma2: "Gemma 2",
    gemma: "Gemma",
    "deepseek-coder": "DeepSeek Coder",
    deepseek: "DeepSeek",
    starcoder2: "StarCoder 2",
    starcoder: "StarCoder",
    "neural-chat": "Neural Chat",
    "orca-mini": "Orca Mini",
    vicuna: "Vicuna",
    wizardlm2: "WizardLM 2",
    yi: "Yi",
  };

  // Check for exact match first
  if (displayNames[name]) {
    return displayNames[name];
  }

  // Check for partial match (e.g., llama3.2:8b-instruct)
  for (const [key, displayName] of Object.entries(displayNames)) {
    if (name.startsWith(key)) {
      const suffix = name.slice(key.length);
      if (suffix) {
        return `${displayName} ${suffix.replace(/^[:-]/, "").toUpperCase()}`;
      }
      return displayName;
    }
  }

  // Default: capitalize
  return name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Fetch available models from Ollama API
 */
export async function fetchOllamaModels(
  baseUrl: string,
): Promise<ConfiguredModel[]> {
  // Normalize the base URL
  const normalizedUrl = baseUrl.replace(/\/$/, "");

  const response = await fetch(`${normalizedUrl}/api/tags`, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
  }

  const data: OllamaTagsResponse = await response.json();

  // Transform to ConfiguredModel
  const models = data.models
    .map((model): ConfiguredModel => {
      // Use the model field if available, otherwise use name
      const modelId = model.model || model.name;

      return {
        id: `ollama:${modelId}`,
        provider: "ollama",
        model: modelId,
        name: getOllamaDisplayName(model.name),
        enabled: true,
        isCustom: false,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return models;
}

/**
 * Create a custom model configuration
 */
export function createCustomModel(
  provider: "openai" | "ollama",
  modelId: string,
  displayName: string,
): ConfiguredModel {
  return {
    id: `${provider}:${modelId}`,
    provider,
    model: modelId,
    name: displayName || modelId,
    enabled: true,
    isCustom: true,
  };
}
