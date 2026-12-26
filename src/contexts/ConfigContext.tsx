"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  getStoredApiKeys,
  setStoredApiKeys,
  getStoredGameSettings,
  setStoredGameSettings,
  getStoredModelConfig,
  setStoredModelConfig,
  getStoredPersonaConfig,
  setStoredPersonaConfig,
  type StoredApiKeys,
  type StoredGameSettings,
} from "@/lib/storage";
import {
  DEFAULT_MODELS,
  DEFAULT_PERSONAS,
  type ConfiguredModel,
  type PersonaPreset,
} from "@/lib/types";
import {
  fetchOpenAIModels,
  fetchOllamaModels,
  createCustomModel,
} from "@/lib/model-discovery";

import { resolveModelSelection, storedModelIds } from "@/lib/model-selection";

interface FetchingState {
  openai: boolean;
  ollama: boolean;
}

interface ConfigContextValue {
  // API Keys
  apiKeys: StoredApiKeys;
  setOpenAIKey: (key: string) => void;
  clearApiKeys: () => void;
  hasRequiredKeys: boolean;
  selection: ReturnType<typeof resolveModelSelection>;

  // Game Settings
  settings: StoredGameSettings;
  updateSettings: (settings: Partial<StoredGameSettings>) => void;

  // Model Configuration
  configuredModels: ConfiguredModel[];
  isFetchingModels: FetchingState;
  fetchModelsFromProvider: (
    provider: "openai" | "ollama",
  ) => Promise<{ success: boolean; count: number; error?: string }>;
  addCustomModel: (
    provider: "openai" | "ollama",
    modelId: string,
    displayName: string,
  ) => void;
  removeModel: (modelId: string) => void;
  toggleModelEnabled: (modelId: string) => void;
  getEnabledModels: () => ConfiguredModel[];

  // Persona Configuration
  configuredPersonas: PersonaPreset[];
  togglePersonaEnabled: (personaId: string) => void;
  getEnabledPersonas: () => PersonaPreset[];

  // Validation
  validateConfig: () => { valid: boolean; errors: string[] };
}

const defaultSettings: StoredGameSettings = {
  locale: "en",
  playerCount: 6,
  discussionRounds: 1,
  selectedPreset: "classic-6",
  roleDistribution: {
    werewolf: 2,
    villager: 1,
    seer: 1,
    witch: 1,
    hunter: 1,
    cupid: 0,
    thief: 0,
    little_girl: 0,
  },
  selectedModels: ["openai:gpt-4o-mini"],
  providerQualifiedModels: true,
  modelAssignment: "random",
  personaAssignment: "random",
};

const ConfigContext = createContext<ConfigContextValue | null>(null);

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [apiKeys, setApiKeys] = useState<StoredApiKeys>({});
  const [settings, setSettings] = useState<StoredGameSettings>(defaultSettings);
  const [configuredModels, setConfiguredModels] =
    useState<ConfiguredModel[]>(DEFAULT_MODELS);
  const [configuredPersonas, setConfiguredPersonas] =
    useState<PersonaPreset[]>(DEFAULT_PERSONAS);
  const [isFetchingModels, setIsFetchingModels] = useState<FetchingState>({
    openai: false,
    ollama: false,
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const storedKeys = getStoredApiKeys();
      const storedSettings = getStoredGameSettings();
      const storedModelConfig = getStoredModelConfig();
      const storedPersonaConfig = getStoredPersonaConfig();

      setApiKeys(storedKeys);
      if (storedSettings) {
        // Ensure personaAssignment has a valid value (migrate "none" to "random")
        const personaAssignment =
          storedSettings.personaAssignment &&
          storedSettings.personaAssignment !== "none"
            ? storedSettings.personaAssignment
            : "random";
        setSettings({
          ...defaultSettings,
          ...storedSettings,
          personaAssignment,
          selectedModels: storedModelIds(
            storedSettings.selectedModels,
            storedSettings.providerQualifiedModels,
          ),
          providerQualifiedModels: true,
        });
      }
      if (Array.isArray(storedModelConfig?.models)) {
        setConfiguredModels(storedModelConfig.models);
      }
      if (
        storedPersonaConfig?.personas &&
        storedPersonaConfig.personas.length > 0
      ) {
        setConfiguredPersonas(storedPersonaConfig.personas);
      }
      setIsLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const setOpenAIKey = useCallback((key: string) => {
    setApiKeys((prev) => {
      const updated = { ...prev, openai: key || undefined };
      setStoredApiKeys(updated);
      return updated;
    });
  }, []);

  const clearApiKeys = useCallback(() => {
    setApiKeys({});
    setStoredApiKeys({});
  }, []);

  const updateSettings = useCallback((update: Partial<StoredGameSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...update };
      setStoredGameSettings(updated);
      return updated;
    });
  }, []);

  // Model management functions
  const fetchModelsFromProvider = useCallback(
    async (
      provider: "openai" | "ollama",
    ): Promise<{ success: boolean; count: number; error?: string }> => {
      setIsFetchingModels((prev) => ({ ...prev, [provider]: true }));

      try {
        let fetchedModels: ConfiguredModel[];

        if (provider === "openai") {
          if (!apiKeys.openai) {
            return {
              success: false,
              count: 0,
              error: "No OpenAI API key configured",
            };
          }
          fetchedModels = await fetchOpenAIModels(apiKeys.openai);
        } else {
          fetchedModels = await fetchOllamaModels();
        }

        // Merge with existing models: keep existing enabled state, add new ones
        setConfiguredModels((prev) => {
          const otherProviderModels = prev.filter(
            (m) => m.provider !== provider,
          );
          const existingProviderModels = prev.filter(
            (m) => m.provider === provider,
          );

          // For fetched models, preserve enabled state if they existed before
          const mergedFetched = fetchedModels.map((fetched) => {
            const existing = existingProviderModels.find(
              (m) => m.id === fetched.id,
            );
            return existing
              ? { ...fetched, enabled: existing.enabled }
              : fetched;
          });

          // Keep custom models that weren't fetched
          const customModels = existingProviderModels.filter(
            (m) => m.isCustom && !fetchedModels.some((f) => f.id === m.id),
          );

          const newModels = [
            ...otherProviderModels,
            ...mergedFetched,
            ...customModels,
          ];
          setStoredModelConfig({ models: newModels });
          return newModels;
        });

        return { success: true, count: fetchedModels.length };
      } catch (e) {
        return {
          success: false,
          count: 0,
          error: e instanceof Error ? e.message : "Unknown error",
        };
      } finally {
        setIsFetchingModels((prev) => ({ ...prev, [provider]: false }));
      }
    },
    [apiKeys.openai],
  );

  const addCustomModel = useCallback(
    (provider: "openai" | "ollama", modelId: string, displayName: string) => {
      const newModel = createCustomModel(provider, modelId, displayName);
      setConfiguredModels((prev) => {
        // Don't add if already exists
        if (prev.some((m) => m.id === newModel.id)) {
          return prev;
        }
        const updated = [...prev, newModel];
        setStoredModelConfig({ models: updated });
        return updated;
      });
    },
    [],
  );

  const removeModel = useCallback((modelId: string) => {
    setConfiguredModels((prev) => {
      const updated = prev.filter((m) => m.id !== modelId);
      setStoredModelConfig({ models: updated });
      return updated;
    });
  }, []);

  const toggleModelEnabled = useCallback((modelId: string) => {
    setConfiguredModels((prev) => {
      const updated = prev.map((m) =>
        m.id === modelId ? { ...m, enabled: !m.enabled } : m,
      );
      setStoredModelConfig({ models: updated });
      return updated;
    });
  }, []);

  const getEnabledModels = useCallback(() => {
    return configuredModels.filter((m) => m.enabled);
  }, [configuredModels]);

  // Persona management functions
  const togglePersonaEnabled = useCallback((personaId: string) => {
    setConfiguredPersonas((prev) => {
      const updated = prev.map((p) =>
        p.id === personaId ? { ...p, enabled: !p.enabled } : p,
      );
      setStoredPersonaConfig({ personas: updated });
      return updated;
    });
  }, []);

  const getEnabledPersonas = useCallback(() => {
    return configuredPersonas.filter((p) => p.enabled);
  }, [configuredPersonas]);

  const selection = useMemo(
    () => resolveModelSelection(settings.selectedModels, configuredModels),
    [settings.selectedModels, configuredModels],
  );
  const hasRequiredKeys = !selection.models.some(
    (m) => m.provider === "openai" && !apiKeys.openai,
  );

  const validateConfig = useCallback(() => {
    const errors: string[] = [];

    // Check player count
    if (settings.playerCount < 6 || settings.playerCount > 10) {
      errors.push("Player count must be between 6 and 10");
    }

    // Check role distribution adds up to player count
    if (settings.roleDistribution) {
      const totalRoles = Object.values(settings.roleDistribution).reduce(
        (sum, count) => sum + count,
        0,
      );
      if (totalRoles !== settings.playerCount) {
        errors.push(
          `Role distribution (${totalRoles}) must equal player count (${settings.playerCount})`,
        );
      }
      // Must have at least 1 werewolf
      if (settings.roleDistribution.werewolf < 1) {
        errors.push("Must have at least 1 werewolf");
      }
    }

    // Check models selected
    if (!settings.selectedModels || settings.selectedModels.length === 0) {
      errors.push("At least one model must be selected");
    }

    if (selection.unavailable.length) {
      errors.push(`Unavailable models: ${selection.unavailable.join(", ")}`);
    }

    // Check API keys
    if (!hasRequiredKeys) {
      errors.push("Missing required API keys for selected models");
    }

    return { valid: errors.length === 0, errors };
  }, [settings, hasRequiredKeys, selection]);

  // Don't render children until we've loaded from localStorage
  if (!isLoaded) {
    return null;
  }

  return (
    <ConfigContext.Provider
      value={{
        apiKeys,
        setOpenAIKey,
        clearApiKeys,
        hasRequiredKeys,
        selection,
        settings,
        updateSettings,
        configuredModels,
        isFetchingModels,
        fetchModelsFromProvider,
        addCustomModel,
        removeModel,
        toggleModelEnabled,
        getEnabledModels,
        configuredPersonas,
        togglePersonaEnabled,
        getEnabledPersonas,
        validateConfig,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within a ConfigProvider");
  }
  return context;
}
