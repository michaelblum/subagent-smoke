#!/usr/bin/env node
// install-agents.mjs
// Syncs this repo's agent roster from .codex/agents-manifest.toml
// into ~/.codex/config.toml.
//
// Usage (agent invokes this, or run directly):
//   node .codex/scripts/install-agents.mjs [--dry-run] [--yes]
//
// --dry-run  Print the diff without writing anything.
// --yes      Skip interactive confirmation (for agent use).

import fs from 'fs';
import path from 'path';
import os from 'os';
import readline from 'readline';

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const AUTO_YES = args.includes('--yes');

// ── Paths ────────────────────────────────────────────────────────────────────
const REPO_ROOT    = path.resolve(import.meta.dirname, '../..');
const MANIFEST     = path.join(REPO_ROOT, '.codex/agents-manifest.toml');
const SYSTEM_CFG   = path.join(os.homedir(), '.codex/config.toml');

// ── Minimal TOML helpers (no deps) ──────────────────────────────────────────
// We only need to parse the manifest's [[agents]] array and write
// [agents.*] blocks into the system config. We do this with
// line-oriented text manipulation to avoid requiring a TOML library.

function parseManifestAgents(src) {
  const agents = [];
  let current = null;
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (line === '[[agents]]') {
      if (current) agents.push(current);
      current = {};
      continue;
    }
    if (!current) continue;
    const m = line.match(/^(\w+)\s*=\s*(.+)$/);
    if (!m) continue;
    const [, k, v] = m;
    if (v.startsWith('[')) {
      // array value
      current[k] = v.replace(/[\[\]"']/g, '').split(',').map(s => s.trim()).filter(Boolean);
    } else {
      current[k] = v.replace(/^"|"$/g, "").replace(/^'|'$/g, "");
    }
  }
  if (current) agents.push(current);
  return agents;
}

function buildAgentBlock(agent) {
  const nicknames = Array.isArray(agent.nickname_candidates)
    ? '[' + agent.nickname_candidates.map(n => `"${n}"`).join(', ') + ']'
    : '[]';
  return [
    `[agents.${agent.key}]`,
    `description         = "${agent.description}"`,
    `nickname_candidates = ${nicknames}`,
    `config_file         = "${agent.config_file}"`,
    '',
  ].join('\n');
}

function removeExistingBlock(src, key) {
  // Remove an existing [agents.<key>] block (up to the next [agents.] or [)
  const lines = src.split('\n');
  const out = [];
  let skipping = false;
  for (const line of lines) {
    if (line.trim() === `[agents.${key}]`) { skipping = true; continue; }
    if (skipping && line.trim().match(/^\[/)) skipping = false;
    if (!skipping) out.push(line);
  }
  return out.join('\n');
}

// ── Main ─────────────────────────────────────────────────────────────────────
if (!fs.existsSync(MANIFEST)) {
  console.error(`ERROR: manifest not found at ${MANIFEST}`);
  process.exit(1);
}
if (!fs.existsSync(SYSTEM_CFG)) {
  console.error(`ERROR: system config not found at ${SYSTEM_CFG}`);
  process.exit(1);
}

const manifestSrc = fs.readFileSync(MANIFEST, 'utf8');
const agents = parseManifestAgents(manifestSrc);

if (agents.length === 0) {
  console.log('No agents found in manifest. Nothing to do.');
  process.exit(0);
}

let systemSrc = fs.readFileSync(SYSTEM_CFG, 'utf8');

const added = [];
const updated = [];

for (const agent of agents) {
  const exists = systemSrc.includes(`[agents.${agent.key}]`);
  if (exists) {
    systemSrc = removeExistingBlock(systemSrc, agent.key);
    updated.push(agent.key);
  } else {
    added.push(agent.key);
  }
  // Append the new block
  systemSrc = systemSrc.trimEnd() + '\n\n' + buildAgentBlock(agent);
}

// ── Report ───────────────────────────────────────────────────────────────────
console.log('\n── /install-agents ──────────────────────────────────────────');
if (added.length)   console.log(`  ADDED:   ${added.join(', ')}`);
if (updated.length) console.log(`  UPDATED: ${updated.join(', ')}`);
console.log(`  TARGET:  ${SYSTEM_CFG}`);
console.log('─────────────────────────────────────────────────────────────\n');

if (DRY_RUN) {
  console.log('[dry-run] No files written.');
  process.exit(0);
}

// ── Confirm ──────────────────────────────────────────────────────────────────
async function confirm() {
  if (AUTO_YES) return true;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question('Write to ~/.codex/config.toml? [y/N] ', ans => {
      rl.close();
      resolve(ans.trim().toLowerCase() === 'y');
    });
  });
}

if (!await confirm()) {
  console.log('Aborted. No files written.');
  process.exit(0);
}

// ── Write ────────────────────────────────────────────────────────────────────
const backup = SYSTEM_CFG + '.bak';
fs.copyFileSync(SYSTEM_CFG, backup);
console.log(`  Backup: ${backup}`);

fs.writeFileSync(SYSTEM_CFG, systemSrc, 'utf8');

// Mark manifest as installed
const now = new Date().toISOString();
const updatedManifest = manifestSrc
  .replace(/^installed\s*=.*$/m, 'installed    = true')
  .replace(/^installed_at\s*=.*$/m, `installed_at = "${now}"`);
fs.writeFileSync(MANIFEST, updatedManifest, 'utf8');

console.log('\n✓ Done. Agents are available in new or resumed Codex sessions.');
console.log('  Remember: update agents-manifest.toml AND the agent .toml file');
console.log('  for any new or modified agent, then run /install-agents again.\n');
