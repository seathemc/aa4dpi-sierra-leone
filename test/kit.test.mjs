import assert from "node:assert/strict";
import test from "node:test";
import { buildBrief, loadKit } from "../src/kit.mjs";

test("loads the Sierra Leone country kit", async () => {
  const kit = await loadKit();
  assert.equal(kit.profile.id, "sierra-leone");
  assert.equal(kit.profile.cohort, 1);
  assert.ok(kit.profile.leadAgencies.length >= 4);
  assert.ok(kit.exchangeFlows.length >= 2);
});

test("builds the procurement-to-payment brief", async () => {
  const brief = await buildBrief("procurement-to-payment");
  assert.equal(brief.country, "Sierra Leone");
  assert.equal(brief.useCase, "Transparent procurement-to-payment");
  assert.ok(brief.layers.length >= 4);
  assert.ok(brief.layers.some((layer) => layer.tools.includes("X-Road")));
});

test("every stack layer has a repository link", async () => {
  const kit = await loadKit();
  for (const stack of kit.dpgStack.stacks) {
    for (const layer of stack.layers) {
      assert.ok(layer.repositories.length > 0, `${layer.name} is missing repositories`);
      assert.ok(layer.repositories.every((url) => url.startsWith("https://github.com/")));
    }
  }
});

