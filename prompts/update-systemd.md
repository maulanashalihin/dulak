# Routine update — systemd

No editing needed. The first deploy created deploy.env in your
project root with the SSH address, server path, service, port,
and (once Cloudflare is set up) the domain as DEPLOY_DOMAIN.
Invoke it in your AI agent as `@prompts/update-systemd.md` each time you push new code.
Never remove or overwrite DEPLOY_DOMAIN — setup-cloudflare.md
and other prompts read the same file.

Structured like update-docker.md, adapted for systemd: the
repo is a git clone on the server (DEPLOY_PATH) and Bun runs
there, so no local cross-compile/upload step like Fondasi's.

Read deploy.env, then update the app:

1. Pre-flight (on the server; stop on any failure, report —
   never force):
   - `cd DEPLOY_PATH`; `git status --short` must be EMPTY
     (local mods on prod would be lost or conflict).
   - `systemctl is-active DEPLOY_SERVICE` must be active.
   - Record the active commit (`OLD=$(git rev-parse --short HEAD)`)
     for rollback.
   - `git fetch`, then check whether this deploy ships new
     migrations and remember it for step 2:
     `git diff --name-only HEAD FETCH_HEAD -- migrations/`
     (non-empty = backup needed — migrations apply at service
     startup, each file in its own transaction, so rolling
     back code alone cannot undo a schema change).
2. Backup — ONLY if step 1 showed `migrations/*.sql` changes;
   code-only deploys skip this entirely:
   - Resolve the DB path from the server `.env` (default is
     `./data/app.sqlite`, relative to DEPLOY_PATH):
     `DB=$(grep ^DATABASE_PATH= .env | cut -d= -f2-); DB=${DB:-./data/app.sqlite}`
     and prefix DEPLOY_PATH if it is relative.
   - `sudo mkdir -p /var/backups` and set
     `BAK=/var/backups/${DEPLOY_SERVICE}-pre-$(date +%F-%H%M%S).db`.
   - Live backup (service stays up — the app runs WAL with a
     5s busy timeout). Never `cp "$DB"` alone: that misses the
     WAL and can be inconsistent. Prefer sqlite3 if present:
     `sudo sqlite3 "$DB" ".backup $BAK"`. If sqlite3 is not
     installed on the server (the first deploy does not install
     it), use the Bun that runs the app (add `sudo env` if the
     DB is not readable as your SSH user):
     `DB="$DB" BAK="$BAK" bun -e 'const {Database}=require("bun:sqlite"); const db=new Database(process.env.DB,{readonly:true}); db.exec("PRAGMA busy_timeout=5000"); db.query("VACUUM INTO ?").run(process.env.BAK)'`
   - Verify the backup exists and passes
     `PRAGMA integrity_check`. If the backup fails, STOP —
     do not pull or restart into a migration without one.
   - Rotate after a verified backup: keep max 3 dumps, delete
     the oldest in the same cycle:
     `ls -1t /var/backups/${DEPLOY_SERVICE}-pre-* | tail -n +4 | while IFS= read -r f; do rm -f "$f"; done`
3. Update: `git pull`, `bun install`, `bun run build`, then
   `sudo systemctl restart DEPLOY_SERVICE` (new migrations
   apply automatically at startup).
4. Gated verify: `systemctl is-active DEPLOY_SERVICE` must be
   active. If DEPLOY_LITESTREAM is file or s3 (see
   prompts/setup-litestream.md), `litestream` must also be
   active — it tails the WAL and must never be stopped,
   disabled, or removed during an update. Poll
   `http://localhost:$DEPLOY_PORT/health` with
   retry until 200 (not a single shot — first hits after a
   restart pay cold-start costs). Check
   `journalctl -u DEPLOY_SERVICE` on suspicion (e.g. a failed
   `[migrate] applied ...` line).
5. Rollback (if 4 fails): `git checkout $OLD`, `bun install`,
   `bun run build`, restart, and re-verify. If migrations were
   applied and the DB/schema is
   suspect, code rollback is NOT enough: stop the service,
   restore the newest pre-update backup over the DB path
   (`sudo cp "$BAK" "$DB"`), delete any stale `"$DB-wal"` /
   `"$DB-shm"` so an old WAL cannot replay over the restore,
   then start the old code and re-verify. Report which
   restore source was used.
6. Tell me the old -> new commit, whether a backup was taken
   (and kept, with its path), and the health results.
