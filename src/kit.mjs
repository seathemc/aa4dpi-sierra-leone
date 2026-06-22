import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function readJson(path) {
  const raw = await readFile(join(root, path), "utf8");
  return JSON.parse(raw);
}

export async function loadKit() {
  const [profile, useCases, dpgStack, exchangeFlows] = await Promise.all([
    readJson("data/country-profile.json"),
    readJson("data/use-cases.json"),
    readJson("data/dpg-stack.json"),
    readJson("data/exchange-flows.json")
  ]);

  return { profile, useCases, dpgStack, exchangeFlows };
}

export async function buildBrief(useCaseId = "procurement-to-payment") {
  const kit = await loadKit();
  const useCase = kit.useCases.find((item) => item.id === useCaseId);
  const stack = kit.dpgStack.stacks.find((item) => item.useCaseId === useCaseId);

  if (!useCase || !stack) {
    const available = kit.useCases.map((item) => item.id).join(", ");
    throw new Error(`Unknown use case "${useCaseId}". Available use cases: ${available}`);
  }

  return {
    country: kit.profile.name,
    cohort: kit.profile.cohort,
    focus: kit.profile.focus,
    useCase: useCase.name,
    outcome: useCase.outcome,
    leadAgencies: kit.profile.leadAgencies.map((agency) => agency.name),
    layers: stack.layers.map((layer) => ({
      name: layer.name,
      tools: layer.recommendedTools,
      owner: layer.owner,
      validation: layer.validation
    })),
    exchangeFlows: kit.exchangeFlows.map((flow) => flow.title),
    validationQuestions: kit.profile.validationQuestions
  };
}

export function formatBrief(brief) {
  const lines = [
    `${brief.country} AA4DPI stack brief`,
    `Cohort ${brief.cohort}`,
    "",
    `Focus: ${brief.focus}`,
    `Use case: ${brief.useCase}`,
    `Outcome: ${brief.outcome}`,
    "",
    "Lead agencies:",
    ...brief.leadAgencies.map((agency) => `- ${agency}`),
    "",
    "Stack layers:"
  ];

  for (const layer of brief.layers) {
    lines.push(`- ${layer.name}: ${layer.tools.join(", ")} (${layer.owner})`);
    lines.push(`  Check: ${layer.validation}`);
  }

  lines.push("", "Exchange flows:");
  lines.push(...brief.exchangeFlows.map((flow) => `- ${flow}`));
  lines.push("", "Questions to validate:");
  lines.push(...brief.validationQuestions.map((question) => `- ${question}`));

  return lines.join("\n");
}

