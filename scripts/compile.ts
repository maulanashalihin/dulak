/**
 * `bun run scripts/compile.ts [outfile]` — AOT production build.
 *
 * Builds client assets, then compiles `src/index.ts` to a native
 * executable for the HOST platform (run this in a Linux container
 * matching the server arch for VPS deploys — see
 * prompts/deploy-systemd.md). Two things ride along:
 *
 * - dist/ is embedded into the binary through a Bun.build plugin
 *   that claims the `./embedded-assets` specifier and substitutes
 *   the manifest + asset texts read at build time, so the binary
 *   serves /assets/* with no dist/ on disk. Plain `bun run` and
 *   tests never see the plugin; they load the empty placeholder
 *   in src/server/embedded-assets.ts and fall through to disk.
 * - `--disallow-code-generation-from-strings=strict`: the compiled
 *   executable refuses eval()/new Function() and every other way to
 *   run code from a string, including inside dependencies.
 *
 * Migrations need no help here — they are already embedded via
 * text imports in src/server/migrations.ts. What stays external
 * by design: .env (injected via systemd EnvironmentFile) and the
 * data/ directory (SQLite + uploads).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildClientAssets } from '../src/server/assets'

await buildClientAssets()

const manifest = JSON.parse(readFileSync('dist/manifest.json', 'utf8')) as unknown
const files: Record<string, string> = {}
for (const name of readdirSync('dist/assets').sort()) {
  files[name] = readFileSync(join('dist/assets', name), 'utf8')
}

const embedAssets: Bun.BunPlugin = {
  name: 'embed-dist-assets',
  setup(build) {
    build.onResolve({ filter: /embedded-assets/ }, (args) => ({
      path: args.path,
      namespace: 'embed-dist-assets',
    }))
    build.onLoad({ filter: /.*/, namespace: 'embed-dist-assets' }, () => ({
      contents: `export const manifest = ${JSON.stringify(manifest)};\nexport const files = ${JSON.stringify(files)};`,
      loader: 'js',
    }))
  },
}

const outfile = process.argv[2] ?? 'server'
const result = await Bun.build({
  entrypoints: ['src/index.ts'],
  compile: {
    outfile,
    // Bun.build's compile defaults to a bytecode bundle (aot: false);
    // the AOT compiler is opt-in here and only builds for the host
    // platform, hence the Linux container in the deploy prompts.
    aot: true,
    disallowCodeGenerationFromStrings: 'strict',
  },
  plugins: [embedAssets],
})
if (!result.success) {
  console.error(result.logs.map(String).join('\n'))
  process.exit(1)
}
console.log(`compiled ${outfile} (${Object.keys(files).length} assets embedded, strict code generation)`)
