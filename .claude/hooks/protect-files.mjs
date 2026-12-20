#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit): blocks writes to files that must not be edited by agents.
// Exit code 2 blocks the tool call and sends stderr back to the agent as the reason.
import { readFileSync } from "node:fs";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const rel = path.relative(root, path.resolve(root, filePath)).split(path.sep).join("/");
const name = path.basename(rel);

const rules = [
  {
    blocked: /^\.env(\..+)?$/.test(name) && name !== ".env.example",
    reason: "Los archivos .env tienen secretos locales: editalos a mano. Para documentar variables usá .env.example.",
  },
  {
    blocked: /^web\/src\/shared\/api\/generated\//.test(rel),
    reason: "Los tipos de la API se generan desde contracts/openapi.yaml con `npm run gen:api`. No se editan a mano.",
  },
  {
    blocked: /(^|\/)Migrations\/.+\.Designer\.cs$|ModelSnapshot\.cs$/.test(rel),
    reason: "Los archivos de migración generados por EF Core no se editan a mano: creá una migración nueva.",
  },
];

const hit = rules.find((r) => r.blocked);
if (hit) {
  process.stderr.write(`Bloqueado (${rel}): ${hit.reason}\n`);
  process.exit(2);
}
process.exit(0);
