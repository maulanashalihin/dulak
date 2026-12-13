# create-dulak

Scaffold a new [Dulak](https://dulak.pages.dev) project — Hono +
bun:sqlite + Inertia v3 boilerplate with auth, roles, SSR, migrations,
tests, and Docker. Code: [github.com/maulanashalihin/dulak](https://github.com/maulanashalihin/dulak).

## Usage

```sh
bun create dulak@latest my-app
```

Or in the current directory:

```sh
bunx create-dulak@latest .
```

The interactive prompt uses **arrow-key navigation** (↑/↓ to select, Enter to confirm) — just like `npm create vite`:

1. **Select a platform** — Bun + SQLite (own VPS) or Cloudflare Workers (no VPS)
2. **Select a JavaScript framework** — React 19, Svelte 5, or Vue 3 (Bun only; Cloudflare ships React 19 + Tailwind)
3. **Select a styling approach** — Vanilla CSS or Tailwind CSS v4 (Bun only)

## Templates

| Template          | Stack                                              | Source                              |
| ----------------- | -------------------------------------------------- | ----------------------------------- |
| `cloudflare`      | Cloudflare Workers + D1/R2 (React 19 + Tailwind)   | `dulak-cf`, branch `main`           |
| `default`         | React 19 + vanilla CSS                             | `dulak`, branch `main`              |
| `svelte-vanilla`  | Svelte 5 + scoped `<style>` CSS                    | `dulak`, `template/svelte-vanilla`  |
| `vue-vanilla`     | Vue 3 + scoped `<style>` CSS                       | `dulak`, `template/vue-vanilla`     |
| `react-tailwind`  | React 19 + Tailwind CSS v4                         | `dulak`, `template/react-tailwind`  |
| `svelte-tailwind` | Svelte 5 + Tailwind CSS v4                         | `dulak`, `template/svelte-tailwind` |
| `vue-tailwind`    | Vue 3 + Tailwind CSS v4                            | `dulak`, `template/vue-tailwind`    |

Select interactively or via `--template`:

```sh
bun create dulak@latest my-app --template cloudflare
bun create dulak@latest my-app --template svelte-vanilla
```

## Options

| Flag             | Description                                      |
| ---------------- | ------------------------------------------------ |
| `--help`, `-h`   | Show help                                        |
| `--no-install`   | Skip running `bun install`                       |
| `--template <n>` | Use template directly (skip both prompts)        |

## What it does

1. Prompts for a project name (if not provided).
2. Prompts for a platform (Bun VPS or Cloudflare Workers) — arrow-key selection.
3. Prompts for a framework (React, Svelte, Vue) and styling (vanilla CSS, Tailwind) — Bun platform only.
4. Downloads the selected template from GitHub (`dulak` or `dulak-cf`).
5. Strips dev-only files (`create-dulak/`, `site/`, `.github`, screenshots, `.env`, etc.).
6. Creates `data/` for local persistence and copies `.env.example` → `.env`.
7. Runs `bun install` (unless `--no-install`).

## License

MIT
