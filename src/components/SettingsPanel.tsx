"use client";

import { useState } from "react";
import { useConfig } from "@/contexts/ConfigContext";
import { useLocale } from "@/contexts/LocaleContext";
import {
  Settings,
  Eye,
  EyeOff,
  Trash2,
  Check,
  Cpu,
  Key,
  RefreshCw,
  Plus,
  X,
  ToggleLeft,
  ToggleRight,
  User,
} from "lucide-react";
import type { ConfiguredModel, PersonaPreset } from "@/lib/types";
import {
  getPersonaName,
  getPersonaDescription,
  getPersonaForLocale,
} from "@/lib/types";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = "api" | "models" | "personas";

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const {
    apiKeys,
    setOpenAIKey,
    setOllamaBaseUrl,
    clearApiKeys,
    configuredModels,
    isFetchingModels,
    fetchModelsFromProvider,
    addCustomModel,
    removeModel,
    toggleModelEnabled,
    configuredPersonas,
    togglePersonaEnabled,
    settings,
    updateSettings,
  } = useConfig();
  const { t, locale } = useLocale();

  const [activeTab, setActiveTab] = useState<TabType>("api");
  const [showOpenAIKey, setShowOpenAIKey] = useState(false);
  const [openaiInput, setOpenaiInput] = useState(apiKeys.openai || "");
  const [ollamaInput, setOllamaInput] = useState(
    apiKeys.ollamaBaseUrl || "http://localhost:11434",
  );
  const [saved, setSaved] = useState(false);

  // Custom model form state
  const [customProvider, setCustomProvider] = useState<"openai" | "ollama">(
    "openai",
  );
  const [customModelId, setCustomModelId] = useState("");
  const [customDisplayName, setCustomDisplayName] = useState("");
  const [showAddModel, setShowAddModel] = useState(false);

  // Fetch status messages
  const [fetchMessage, setFetchMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    setOpenAIKey(openaiInput);
    setOllamaBaseUrl(ollamaInput);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    clearApiKeys();
    setOpenaiInput("");
    setOllamaInput("http://localhost:11434");
  };

  const handleFetchModels = async (provider: "openai" | "ollama") => {
    setFetchMessage(null);
    const result = await fetchModelsFromProvider(provider);
    if (result.success) {
      setFetchMessage({
        type: "success",
        text: `${t.modelManagement.fetchSuccess} (${result.count})`,
      });
    } else {
      setFetchMessage({
        type: "error",
        text: `${t.modelManagement.fetchError}: ${result.error}`,
      });
    }
    setTimeout(() => setFetchMessage(null), 3000);
  };

  const handleAddCustomModel = () => {
    if (customModelId.trim()) {
      addCustomModel(
        customProvider,
        customModelId.trim(),
        customDisplayName.trim() || customModelId.trim(),
      );
      setCustomModelId("");
      setCustomDisplayName("");
      setShowAddModel(false);
    }
  };

  const openaiModels = configuredModels.filter((m) => m.provider === "openai");
  const ollamaModels = configuredModels.filter((m) => m.provider === "ollama");

  const renderPersonaItem = (persona: PersonaPreset) => (
    <div
      key={persona.id}
      className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)]"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={() => togglePersonaEnabled(persona.id)}
          className="flex-shrink-0"
        >
          {persona.enabled ? (
            <ToggleRight className="w-6 h-6 text-[var(--green-success)]" />
          ) : (
            <ToggleLeft className="w-6 h-6 text-[var(--text-disabled)]" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
              {getPersonaName(persona, locale)}
            </span>
            {getPersonaForLocale(persona, locale).temperament && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded ${
                  getPersonaForLocale(persona, locale).temperament ===
                  "aggressive"
                    ? "bg-[var(--red-tint)] text-[var(--red-error)]"
                    : getPersonaForLocale(persona, locale).temperament ===
                        "passive"
                      ? "bg-[var(--green-tint)] text-[var(--green-success)]"
                      : "bg-[var(--orange-tint)] text-[var(--orange-primary)]"
                }`}
              >
                {getPersonaForLocale(persona, locale).temperament}
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--text-disabled)] truncate block">
            {getPersonaDescription(persona, locale)}
          </span>
        </div>
      </div>
    </div>
  );

  const renderModelItem = (model: ConfiguredModel) => (
    <div
      key={model.id}
      className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)]"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={() => toggleModelEnabled(model.id)}
          className="flex-shrink-0"
        >
          {model.enabled ? (
            <ToggleRight className="w-6 h-6 text-[var(--green-success)]" />
          ) : (
            <ToggleLeft className="w-6 h-6 text-[var(--text-disabled)]" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
              {model.name}
            </span>
            {model.isCustom && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--purple-tint)] text-[var(--purple-primary)]">
                {t.modelManagement.customModel}
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--text-disabled)] truncate block">
            {model.model}
          </span>
        </div>
      </div>
      <button
        onClick={() => removeModel(model.id)}
        className="flex-shrink-0 p-1.5 rounded-lg text-[var(--text-disabled)] hover:text-[var(--red-error)] hover:bg-[var(--red-tint)] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--purple-tint)] flex items-center justify-center">
              <Settings className="w-5 h-5 text-[var(--purple-primary)]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {t.settings.title}
              </h2>
              <p className="text-sm text-[var(--text-disabled)]">
                {t.settings.keysStoredLocally}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[var(--text-disabled)] hover:text-[var(--text-primary)] transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--border-subtle)]">
          <button
            onClick={() => setActiveTab("api")}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "api"
                ? "text-[var(--orange-primary)] border-b-2 border-[var(--orange-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Key className="w-4 h-4" />
            {t.settings.apiKeys}
          </button>
          <button
            onClick={() => setActiveTab("models")}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "models"
                ? "text-[var(--orange-primary)] border-b-2 border-[var(--orange-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Cpu className="w-4 h-4" />
            {t.modelManagement.configuredModels}
          </button>
          <button
            onClick={() => setActiveTab("personas")}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "personas"
                ? "text-[var(--orange-primary)] border-b-2 border-[var(--orange-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <User className="w-4 h-4" />
            {t.personaManagement.title}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "api" ? (
            <div className="flex flex-col gap-6">
              {/* OpenAI API Key */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.settings.openaiKey}
                </label>
                <div className="relative">
                  <input
                    type={showOpenAIKey ? "text" : "password"}
                    value={openaiInput}
                    onChange={(e) => setOpenaiInput(e.target.value)}
                    placeholder="sk-..."
                    className="w-full px-4 py-3 pr-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none focus:border-[var(--orange-primary)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOpenAIKey(!showOpenAIKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-disabled)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {showOpenAIKey ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-[var(--text-disabled)]">
                  {t.settings.openaiKeyHint}
                </p>
              </div>

              {/* Ollama Base URL */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.settings.ollamaUrl}
                </label>
                <input
                  type="text"
                  value={ollamaInput}
                  onChange={(e) => setOllamaInput(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none focus:border-[var(--orange-primary)] transition-colors"
                />
                <p className="text-xs text-[var(--text-disabled)]">
                  {t.settings.ollamaUrlHint}
                </p>
              </div>

              {/* Security Note */}
              <div className="p-4 rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)]">
                <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    {t.settings.securityNote}
                  </span>{" "}
                  {t.settings.securityNoteText}
                </p>
              </div>
            </div>
          ) : activeTab === "models" ? (
            <div className="flex flex-col gap-6">
              {/* Fetch status message */}
              {fetchMessage && (
                <div
                  className={`p-3 rounded-lg text-sm ${
                    fetchMessage.type === "success"
                      ? "bg-[var(--green-tint)] text-[var(--green-success)]"
                      : "bg-[var(--red-tint)] text-[var(--red-error)]"
                  }`}
                >
                  {fetchMessage.text}
                </div>
              )}

              {/* OpenAI Models */}
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.modelManagement.openaiModels}
                </h3>
                <div className="flex flex-col gap-2">
                  {openaiModels.length === 0 ? (
                    <p className="text-sm text-[var(--text-disabled)] py-4 text-center">
                      {t.modelManagement.noModelsConfigured}
                    </p>
                  ) : (
                    openaiModels.map(renderModelItem)
                  )}
                </div>
              </div>

              {/* Ollama Models */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                    {t.modelManagement.ollamaModels}
                  </h3>
                  <button
                    onClick={() => handleFetchModels("ollama")}
                    disabled={isFetchingModels.ollama}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--orange-tint)] text-[var(--orange-primary)] hover:bg-[var(--orange-primary)] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isFetchingModels.ollama ? "animate-spin" : ""}`}
                    />
                    {isFetchingModels.ollama
                      ? t.modelManagement.fetching
                      : t.modelManagement.fetchModels}
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {ollamaModels.length === 0 ? (
                    <p className="text-sm text-[var(--text-disabled)] py-4 text-center">
                      {t.modelManagement.noModelsConfigured}
                    </p>
                  ) : (
                    ollamaModels.map(renderModelItem)
                  )}
                </div>
              </div>

              {/* Add Custom Model */}
              {!showAddModel ? (
                <button
                  onClick={() => setShowAddModel(true)}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--purple-primary)] hover:text-[var(--purple-primary)] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {t.modelManagement.addCustomModel}
                </button>
              ) : (
                <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)]">
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-2">
                      <select
                        value={customProvider}
                        onChange={(e) =>
                          setCustomProvider(
                            e.target.value as "openai" | "ollama",
                          )
                        }
                        className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--purple-primary)]"
                      >
                        <option value="openai">OpenAI</option>
                        <option value="ollama">Ollama</option>
                      </select>
                      <input
                        type="text"
                        value={customModelId}
                        onChange={(e) => setCustomModelId(e.target.value)}
                        placeholder={t.modelManagement.modelId}
                        className="flex-1 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-placeholder)] focus:outline-none focus:border-[var(--purple-primary)]"
                      />
                    </div>
                    <input
                      type="text"
                      value={customDisplayName}
                      onChange={(e) => setCustomDisplayName(e.target.value)}
                      placeholder={t.modelManagement.displayName}
                      className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-placeholder)] focus:outline-none focus:border-[var(--purple-primary)]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setShowAddModel(false);
                          setCustomModelId("");
                          setCustomDisplayName("");
                        }}
                        className="px-3 py-1.5 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        {t.settings.cancel}
                      </button>
                      <button
                        onClick={handleAddCustomModel}
                        disabled={!customModelId.trim()}
                        className="px-3 py-1.5 rounded-lg text-sm font-medium bg-[var(--purple-primary)] text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                      >
                        {t.modelManagement.add}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Personas Tab */
            <div className="flex flex-col gap-6">
              {/* Persona Assignment Mode */}
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                  {t.personaManagement.assignment}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(["none", "random", "round-robin"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() =>
                        updateSettings({ personaAssignment: mode })
                      }
                      className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-colors ${
                        settings.personaAssignment === mode
                          ? "border-[var(--orange-primary)] bg-[var(--orange-tint)]"
                          : "border-[var(--border-default)] bg-[var(--bg-elevated)] hover:border-[var(--border-active)]"
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          settings.personaAssignment === mode
                            ? "text-[var(--orange-primary)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {mode === "none"
                          ? t.personaManagement.none
                          : mode === "random"
                            ? t.personaManagement.random
                            : t.personaManagement.roundRobin}
                      </span>
                      <span className="text-xs text-[var(--text-disabled)] text-center">
                        {mode === "none"
                          ? t.personaManagement.noneDesc
                          : mode === "random"
                            ? t.personaManagement.randomDesc
                            : t.personaManagement.roundRobinDesc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Persona List */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                    {t.personaManagement.enabledPersonas}
                  </h3>
                  <span className="text-xs text-[var(--text-disabled)]">
                    {configuredPersonas.filter((p) => p.enabled).length} /{" "}
                    {configuredPersonas.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {configuredPersonas.map(renderPersonaItem)}
                </div>
              </div>

              {/* Info Note */}
              <div className="p-4 rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)]">
                <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
                  {t.personaManagement.subtitle}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-[var(--border-subtle)]">
          {activeTab === "api" ? (
            <>
              <button
                onClick={handleClear}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-[var(--red-error)] hover:bg-[var(--red-tint)] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {t.settings.clearAll}
                </span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  {t.settings.cancel}
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)] text-white font-medium hover:opacity-90 transition-opacity"
                >
                  {saved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.settings.saved}</span>
                    </>
                  ) : (
                    <span>{t.settings.saveConfiguration}</span>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-end w-full">
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-gradient-to-br from-[var(--orange-primary)] to-[var(--orange-light)] text-white font-medium hover:opacity-90 transition-opacity"
              >
                {t.settings.done}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
