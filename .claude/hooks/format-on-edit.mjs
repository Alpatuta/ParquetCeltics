#!/usr/bin/env node
// PostToolUse hook (Edit|Write|MultiEdit): formats the file that was just changed.
// - web/**  (ts, tsx, js, jsx, css, json, md) -> Prettier, if web/ has it installed
// - api/**  (cs)                              -> dotnet format whitespace on that file
// Never blocks the agent: formatting problems are reported, not fatal.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const rel = path.relative(root, path.resolve(root, filePath)).split(path.sep).join("/");
const ext = path.extname(rel).toLowerCase();

const run = (cmd, args, cwd) =>
  spawnSync(cmd, args, { cwd, encoding: "utf8", shell: process.platform === "win32", timeout: 60_000 });

let result;
if (rel.startsWith("web/") && [".ts", ".tsx", ".js", ".jsx", ".css", ".json", ".md"].includes(ext)) {
  const webDir = path.join(root, "web");
  const prettier = path.join(webDir, "node_modules", ".bin", process.platform === "win32" ? "prettier.cmd" : "prettier");
  if (!existsSync(prettier)) process.exit(0); // web/ not scaffolded yet
  result = run(`"${prettier}"`, ["--write", `"${path.join(root, rel)}"`], webDir);
} else if (rel.startsWith("api/") && ext === ".cs") {
  const apiDir = path.join(root, "api");
  result = run("dotnet", ["format", "whitespace", ".", "--folder", "--include", `"${rel.slice(4)}"`], apiDir);
} else {
  process.exit(0);
}

if (result.status !== 0) {
  // Exit 0 + stderr: shown in the transcript without blocking.
  process.stderr.write(`format-on-edit: could not format ${rel}\n${result.stderr || result.stdout || ""}`);
}
process.exit(0);
