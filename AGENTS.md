# subagent-smoke — Agent Instructions

This repo is a reference implementation and smoke-test harness for the
Codex multi-agent roster. It ships a full set of general-purpose subagent
configs and the `/install-agents` slash command to register them system-wide.

## Quick start

If you are an agent reading this in a fresh session:

1. Check `.codex/agents-manifest.toml` — look at `installed` and `installed_at`.
2. If `installed = false`, tell the user to type `/install-agents` in the
   Codex TUI (the prompt file must be symlinked or copied to
   `~/.codex/prompts/install-agents.md` first — see Setup below).
3. If `installed = true`, the roster is live in `~/.codex/config.toml`
   and subagents are available immediately.

## Setup (one-time per machine)

Codex slash commands must live in `~/.codex/prompts/`. Copy or symlink
the prompt file once, then `/install-agents` will appear in the `/` menu
in every session on this machine:

```bash
mkdir -p ~/.codex/prompts
# Option A: symlink (stays in sync with repo pulls automatically)
ln -sf /Users/Michael/Code/subagent-smoke/.codex/prompts/install-agents.md \
       ~/.codex/prompts/install-agents.md

# Option B: copy (static snapshot)
cp .codex/prompts/install-agents.md ~/.codex/prompts/install-agents.md
```

Restart Codex after the first symlink/copy. The command appears as
`/prompts:install-agents` or `/install-agents` depending on your Codex version.

## Slash command: `/install-agents`

Syncs the repo's agent roster into `~/.codex/config.toml`.

**When to use:** First time opening this repo, or after adding/modifying
any agent in `.codex/agents-manifest.toml`.

**What it runs:**
```
node .codex/scripts/install-agents.mjs
```

## Two-place update contract

After installation, agent definitions live in TWO places:

| Place | What lives here |
|---|---|
| `.codex/agents/<role>.toml` | Model, effort, sandbox mode, developer instructions |
| `~/.codex/config.toml` `[agents.<role>]` | Registry entry Codex reads at spawn time |

**Workflow for any agent change:**
1. Edit `.codex/agents/<role>.toml`
2. Edit `.codex/agents-manifest.toml` (description, nicknames, path)
3. Run `/install-agents` (or `node .codex/scripts/install-agents.mjs`)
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

1. Copy `.codex/prompts/install-agents.md` → same path in target repo
2. Copy `.codex/scripts/install-agents.mjs` → same path in target repo
3. Create `.codex/agents-manifest.toml` with that repo’s `[repo]` block
   and `[[agents]]` entries.
4. Copy or create `.codex/agents/<role>.toml` files as needed.
5. Symlink the prompt file to `~/.codex/prompts/` (see Setup above).
6. Run `/install-agents`.
