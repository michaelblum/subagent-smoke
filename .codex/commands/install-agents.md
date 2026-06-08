# /install-agents

Sync this repo's agent roster into `~/.codex/config.toml` so that
`spawn_agent` can see them at startup.

## What this command does

1. Reads `.codex/agents-manifest.toml` in this repo — the canonical source
   of truth for all agent registrations and their local `.toml` paths.
2. Reads `~/.codex/config.toml`.
3. For each agent block in the manifest:
   - If the agent key already exists in the system config, replaces it.
   - If it is new, appends it.
4. Writes the updated system config back.
5. Marks `.codex/agents-manifest.toml` with `installed = true` and
   `installed_at` timestamp.
6. Reports exactly which agents were added or updated.

## What it does NOT do

- Does not remove agents from the system config that are not in this repo.
- Does not modify any agent `.toml` files.
- Does not commit or push anything.
- Does not run without explicit user confirmation.

## Two-place update contract

After installation, agent definitions for this repo live in TWO places:

| Place | Purpose |
|---|---|
| `.codex/agents/<role>.toml` | Model, effort, sandbox, instructions |
| `~/.codex/config.toml` `[agents.<role>]` block | Registry entry Codex reads at spawn time |

If you add a new agent or rename one, update BOTH. The manifest
(`.codex/agents-manifest.toml`) is the checklist that keeps them in sync.
Run `/install-agents` again after any manifest change.

## Usage

Type `/install-agents` in any Codex session opened in this repo.
The agent will find this file, follow the procedure, and ask for
your confirmation before writing to `~/.codex/config.toml`.
