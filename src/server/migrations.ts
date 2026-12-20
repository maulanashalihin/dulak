/**
 * Minimal SQL migration runner — zero dependencies, matches the
 * bun:sqlite philosophy of the boilerplate.
 *
 * - SQL files live in `migrations/` and are EMBEDDED into the process
 *   at build/startup via text imports below (Bun 1.5 loaders), so the
 *   runner never reads the filesystem: it works from any working
 *   directory and inside a `bun compile` AOT binary.
 * - Applied files are recorded in `schema_migrations`; each migration runs
 *   once, inside a transaction.
 * - Never edit an applied migration — add a new numbered file instead
 *   (e.g. `0006_add_posts.sql`) AND register its import in MIGRATIONS
 *   below, in filename order. An unregistered file silently never runs.
 */
import m0001 from '../../migrations/0001_users.sql' with { type: 'text' }
import m0002 from '../../migrations/0002_sessions.sql' with { type: 'text' }
import m0003 from '../../migrations/0003_password_resets.sql' with { type: 'text' }
import m0004 from '../../migrations/0004_uploads.sql' with { type: 'text' }
import m0005 from '../../migrations/0005_email_verification.sql' with { type: 'text' }
import type { Database } from 'bun:sqlite'

const MIGRATIONS: ReadonlyArray<readonly [string, string]> = [
  ['0001_users.sql', m0001],
  ['0002_sessions.sql', m0002],
  ['0003_password_resets.sql', m0003],
  ['0004_uploads.sql', m0004],
  ['0005_email_verification.sql', m0005],
]

export function migrate(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `)

  const applied = new Set(
    db.query<{ version: string }, []>(`SELECT version FROM schema_migrations`)
      .all()
      .map((row) => row.version),
  )

  for (const [file, sql] of MIGRATIONS) {
    if (applied.has(file)) continue
    const apply = db.transaction((version: string) => {
      db.exec(sql)
      db.query(`INSERT INTO schema_migrations (version) VALUES (?)`).run(version)
    })
    apply(file)
    console.log(`[migrate] applied ${file}`)
  }
}
