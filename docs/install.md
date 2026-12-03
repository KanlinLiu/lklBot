---
layout: default
title: Install and run
lang: en
nav: install
alt: /zh/install/
description: "Install lklbot and run the live demo. Node.js 22.15, pnpm, and an OpenAI-compatible model."
---

# Install and run

Node.js 22.15 or newer. See `engines` in [package.json]({{ site.repository_url }}/blob/main/package.json). The store uses `node:sqlite`. Install [pnpm](https://pnpm.io/).

```bash
git clone https://github.com/KanlinLiu/lklBot.git
cd lklBot
pnpm install
```

This repository is source-only for now: it is not published to npm, so there is
no `npm install -g lklbot` from the registry. Day to day, run the CLI in the
checkout with `pnpm lklbot ...`.

The package does build. `pnpm build` emits `dist/` and the `bin.lklbot` entry
(`./dist/cli/main.js`), so a packed tarball runs without `tsx`. `lklbot
--version` prints the package version. To smoke a local pack/install without a
registry, see [docs/RELEASE.md]({{ site.repository_url }}/blob/main/docs/RELEASE.md)
and run `pnpm tsx scripts/package-smoke.ts`.

`pnpm test` runs the offline fixture suite. Use `pnpm test:live` for explicit live checks.

For a custom OpenAI-compatible endpoint, configure the base URL, key, and model ID. A built-in provider preset can supply its own base URL and model.

```bash
export LKLBOT_API_BASE=https://models.example/v1
export LKLBOT_API_KEY=your-key
export LKLBOT_API_MODEL=your-model-id
pnpm test:live
```

`pnpm demo` uses real channels only. It creates and reads real GitHub issues, and posts real issue comments through `gh`. There is no fake IM or GitHub fallback. Log in with `gh auth login`, and set `LKLBOT_GH_REPO` to a repository this `gh` login can write, before the demo. Unset, the demo uses `KanlinLiu/lklBot`.

```bash
gh auth login
export LKLBOT_GH_REPO=your-account/your-writable-repo
pnpm demo
pnpm lklbot chat "fix the login timeout"
```

`LKLBOT_API_BASE` can be any OpenAI-compatible URL. A local [Magpie](https://github.com/yetone/magpie) gateway is fine. Use the gateway token as the key, and Magpie's model id.

```bash
export LKLBOT_API_BASE=http://127.0.0.1:3425/v1
export LKLBOT_API_KEY=magpie
export LKLBOT_API_MODEL=your-gateway-model-id
export LKLBOT_GH_REPO=your-account/your-writable-repo
pnpm demo
```

One model for the process. A small model fits the Router and Watchdog. A stronger one fits the Worker.

State lives in `LKLBOT_HOME`, or in `./.lklbot` (SQLite).

```bash
pnpm lklbot tasks
pnpm lklbot status
pnpm lklbot metrics
```

Runtime always constructs sharded routers, the Worker mesh, long-term memory, the lifecycle bus, and A2A. There is no extension opt-in flag. Configure them with `LKLBOT_SHARDS`, `LKLBOT_MESH_CAPACITY`, and `LKLBOT_INSTANCE_ID`; see [docs/MODULES.md]({{ site.repository_url }}/blob/main/docs/MODULES.md).

Worker `bash` requires `sandbox-exec` on macOS or `bwrap` on Linux; a missing wrapper is a hard error, and CI installs bubblewrap.

Closing those issues is best-effort. Each scenario calls `closeGithubIssues` only after its main work. A failed close is ignored, so the issue stays open and the demo does not fail for that. A throw, or a return before that call, also leaves issues open: a later `createIssue` can fail after earlier ones exist, the watchdog scenario returns when the issue has no trigger, and the spill scenario returns when a trigger is missing. `LKLBOT_GH_KEEP=1` skips the close on purpose. After a run, look through the repo for open issues labeled `lklbot-demo`.

Feishu setup is in the repo: [docs/REAL_CHANNELS.md]({{ site.repository_url }}/blob/main/docs/REAL_CHANNELS.md).

## Upgrading an existing checkout

The CLI is now `lklbot`, and project environment variables use the `LKLBOT_` prefix. Update scripts, service definitions, and bot mentions to use `@lklbot`. The default state directory is `./.lklbot`. Rename and unset old variables before starting lklBot. Verify the existing actor and group allowlists, required sandbox dimensions, and read isolation under their new names.

Stop the old process and back up its database using `pnpm ds-agent backup --out /absolute/path/lklbot-backup.db` from the old checkout. Restore that snapshot with `pnpm lklbot restore /absolute/path/lklbot-backup.db` from the new checkout. Keep the old state directory as a backup. Copy any filesystem-based configuration, vault and workspaces you still need into the new state directory separately.
