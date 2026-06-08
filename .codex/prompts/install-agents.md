# install-agents

Sync this repo's agent roster into `~/.codex/config.toml` so that
`spawn_agent` can see the registered roles at startup.

Run this command:

```
node .codex/scripts/install-agents.mjs
```

This will:
1. Read `.codex/agents-manifest.toml` in the current repo.
2. Read `~/.codex/config.toml`.
3. Insert or replace each `[agents.<role>]` block.
4. Back up the system config to `~/.codex/config.toml.bak` first.
5. Ask for confirmation before writing.
6. Mark `installed = true` in the manifest.
7. Report which agents were added or updated.

After it completes, agents are available in new or resumed Codex sessions.

**Two-place update contract:** After installation, agent definitions live in
two places. See `.codex/agents-manifest.toml` and `AGENTS.md` for the
full update workflow.
