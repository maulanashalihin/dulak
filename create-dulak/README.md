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

1. **Select a JavaScript framework** — React 19, Svelte 5, or Vue 3 (all use Tailwind CSS v4 + beUI)

## Templates

| Template          | Stack                              | Branch                    |
| ----------------- | ---------------------------------- | ------------------------- |
| `default`         | React 19 + Tailwind CSS v4         | `main`                    |
| `svelte-tailwind` | Svelte 5 + Tailwind CSS v4         | `template/svelte-tailwind`|
| `vue-tailwind`    | Vue 3 + Tailwind CSS v4            | `template/vue-tailwind`   |

Select interactively or via `--template`:

```sh
bun create dulak@latest my-app --template svelte-tailwind
```

## Options

| Flag             | Description                                      |
| ---------------- | ------------------------------------------------ |
| `--help`, `-h`   | Show help                                        |
| `--no-install`   | Skip running `bun install`                       |
| `--template <n>` | Use template directly (skip the prompt)          |

## What it does

1. Prompts for a project name (if not provided).
2. Prompts for a framework (React, Svelte, Vue) — arrow-key selection.
3. Downloads the selected template branch from GitHub.
4. Strips dev-only files (`create-dulak/`, screenshots, `.env`, etc.).
5. Creates `data/` for SQLite and copies `.env.example` → `.env`.
6. Runs `bun install` (unless `--no-install`).

## License

MIT
