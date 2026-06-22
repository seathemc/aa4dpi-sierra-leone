import { buildBrief, formatBrief } from "./kit.mjs";

const useCaseId = process.argv[2] || "procurement-to-payment";

try {
  const brief = await buildBrief(useCaseId);
  console.log(formatBrief(brief));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

