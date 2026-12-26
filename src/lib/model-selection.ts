import type { ConfiguredModel } from "./types";

// A legacy model name alone cannot identify its original provider, even if
// only one provider currently offers it. Require an explicit new selection.
export function storedModelIds(ids: string[], qualified?: boolean): string[] {
  if (!Array.isArray(ids)) return [];
  return ids
    .filter((id) => typeof id === "string")
    .map((id) => (qualified ? id : `legacy:${id}`));
}

export function resolveModelSelection(
  ids: string[],
  configured: ConfiguredModel[],
) {
  const models: ConfiguredModel[] = [];
  const unavailable: string[] = [];
  for (const id of ids) {
    const model = configured.find(
      (m) => m.enabled && m.id === id && id === `${m.provider}:${m.model}`,
    );
    if (model) models.push(model);
    else unavailable.push(id);
  }
  // Never start a different game with only a subset of the selected models.
  return { models: unavailable.length ? [] : models, unavailable };
}
