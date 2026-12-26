import assert from "node:assert/strict";
import test from "node:test";
import {
  resolveModelSelection,
  storedModelIds,
} from "../src/lib/model-selection.ts";

const local = {
  id: "ollama:shared",
  provider: "ollama",
  model: "shared",
  enabled: true,
};
const cloud = {
  id: "openai:shared",
  provider: "openai",
  model: "shared",
  enabled: true,
};

test("matching names never change provider", () => {
  const ids = storedModelIds([local.id], true);
  assert.deepEqual(resolveModelSelection(ids, [cloud, local]).models, [local]);
  assert.deepEqual(resolveModelSelection([cloud.id], [local, cloud]).models, [
    cloud,
  ]);
});

test("a removed or disabled model prevents the whole submission", () => {
  for (const configured of [
    [cloud],
    [cloud, { ...local, enabled: false }],
    [],
  ]) {
    const selection = resolveModelSelection([local.id], configured);
    assert.deepEqual(selection, { models: [], unavailable: [local.id] });
    assert.deepEqual(
      resolveModelSelection([cloud.id, local.id], configured).models,
      [],
    );
  }
});

test("legacy selections require confirmation even after local removal", () => {
  for (const name of ["shared", "openai:shared"]) {
    const selection = resolveModelSelection(storedModelIds([name]), [cloud]);
    assert.equal(selection.models.length, 0);
    assert.equal(selection.unavailable.length, 1);
  }
});

test("mislabelled provider cannot reinterpret a qualified ID", () => {
  assert.deepEqual(
    resolveModelSelection([local.id], [{ ...cloud, id: local.id }]).models,
    [],
  );
});
