"use client";

import React, { createContext, useContext, useMemo } from "react";
import {
  type Locale,
  type UITranslations,
  getTranslations,
  getPlayerNames,
} from "@/lib/i18n";
import { useConfig } from "./ConfigContext";

interface LocaleContextValue {
  locale: Locale;
  t: UITranslations;
  playerNames: string[];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useConfig();
  const locale = settings.locale as Locale;

  const value = useMemo(
    () => ({
      locale,
      t: getTranslations(locale),
      playerNames: getPlayerNames(locale),
    }),
    [locale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
