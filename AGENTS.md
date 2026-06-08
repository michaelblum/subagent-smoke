# subagent-smoke — Agent Instructions

This repo is a reference implementation and smoke-test harness for the
Codex multi-agent roster. It ships a full set of general-purpose subagent
configs and the `/install-agents` command to register them system-wide.

## Quick start

If you are an agent reading this in a fresh session:

1. Check `.codex/agents-manifest.toml` — look at `installed` and `installed_at`.
2. If `installed = false`, suggest the user run `/install-agents` before
   dispatching any subagents.
3. If `installed = true`, the roster is live in `~/.codex/config.toml`
   and subagents are available immediately.

## Slash command

### `/install-agents`

Syncs the repo's agent roster into `~/.codex/config.toml` so Codex can
see registered agents at spawn time.

**When to use:** First time opening this repo, or after adding/modifying
any agent in `agents-manifest.toml`.

**How it works:**
- Reads `.codex/agents-manifest.toml`
- Inserts or replaces `[agents.<role>]` blocks in `~/.codex/config.toml`
- Backs up the system config first (`~/.codex/config.toml.bak`)
- Marks `installed = true` in the manifest
- Requires user confirmation before writing

**Invocation:** Type `/install-agents` — the agent will run:
```
node .codex/scripts/install-agents.mjs
```

## Two-place update contract

After installation, agent definitions live in TWO places:

| Place | What lives here |
|---|---|
| `.codex/agents/<role>.toml` | Model, effort, sandbox mode, developer instructions |
| `~/.codex/config.toml` `[agents.<role>]` | Registry entry Codex reads at spawn time |

**Both must be kept in sync.** The manifest (`.codex/agents-manifest.toml`)
is the checklist. Workflow for any agent change:

1. Edit `.codex/agents/<role>.toml` (model, instructions, etc.)
2. Edit `.codex/agents-manifest.toml` (description, nickname_candidates, path)
3. Run `/install-agents` to push the registry update to `~/.codex/config.toml`
4. New or resumed sessions will see the change.

## Agent roster

| Role | Model | Effort | Sandbox |
|---|---|---|---|
| architect | gpt-5.5 | medium | read-only |
| implementer | gpt-5.4 | medium | danger-full-access |
| reviewer | gpt-5.4 | medium | read-only |
| explorer | gpt-5.4-mini | low | read-only |
| validator | gpt-5.4-mini | low | read-only |
| operator | gpt-5.4-mini | low | read-only |
| steward | gpt-5.4-mini | low | danger-full-access |

## Porting to another repo

To bring this system to a different repo:

1. Copy `.codex/commands/install-agents.md` → same path in target repo
2. Copy `.codex/scripts/install-agents.mjs` → same path in target repo
3. Create `.codex/agents-manifest.toml` for the target repo — update
   `[repo]` block and `[[agents]]` entries with correct paths and roles.
4. Copy or create `.codex/agents/<role>.toml` files as needed.
5. Run `/install-agents` in a session opened in the target repo.
