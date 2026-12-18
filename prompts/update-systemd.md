# Routine update — systemd (JIT or AOT)

No editing needed. The first deploy created deploy.env in your
project root with the SSH address, server path, service, port,
domain (once Cloudflare is set up), the deploy mode, and the
deployed commit. Invoke it in your AI agent as
`@prompts/update-systemd.md` each time you push new code.
Never remove or overwrite DEPLOY_DOMAIN or DEPLOY_LITESTREAM —
setup-cloudflare.md, setup-litestream.md, and other prompts
read the same file.

The update branches on DEPLOY_MODE from deploy.env:
- `jit`: the repo is a git clone on the server and Bun runs
  there — pull and restart in place.
- `aot`: fondasi-style — build a new binary locally, ship it,
  swap it in with the previous binary kept for rollback. No
  Bun and no clone on the server.
A deploy.env written before modes existed has no DEPLOY_MODE
line: that deploy is `jit` by definition. Treat a missing
DEPLOY_MODE as jit, and save it (plus DEPLOY_COMMIT) back to
deploy.env after a successful update (step 7).

Read deploy.env, then update the app:

1. Pre-flight (stop on any failure, report — never force):
   - `systemctl is-active DEPLOY_SERVICE` must be active.
   - Record the active commit as OLD and check whether this
     deploy ships new migrations and/or a data SQL file
     (a `*.sql` outside `migrations/`; remembered for steps
     2 and 4 — migrations apply at service startup, each file
     in its own transaction, so rolling back code alone
     cannot undo a schema change):
     - jit: on the server, `git status --short` must be EMPTY
       (local mods on prod would be lost or conflict),
       `OLD=$(git rev-parse HEAD)`, then `git fetch` and
       `git diff --name-only HEAD FETCH_HEAD -- '*.sql'`
       (files under `migrations/` = migration backup gate in
       step 2; files outside it = data SQL in step 4).
     - aot: locally, `git status --short` must be EMPTY and
       `OLD` is DEPLOY_COMMIT from deploy.env. Migrations
       changed = the local `migrations/` differs from the
       synced copy on the server:
       `rsync -avnc migrations/ <DEPLOY_SSH>:<DEPLOY_PATH>/migrations/`
       (any output = changed; also run the same check for a
       data SQL range locally:
       `git diff --name-only $OLD HEAD -- '*.sql'` minus
       `migrations/`. If DEPLOY_COMMIT is missing, ASK me
       whether this deploy ships a data SQL file — never
       guess.) Record the running binary's hash
       (`sha256sum <DEPLOY_PATH>/server`) for rollback checks.
2. Backup — ONLY if step 1 showed `migrations/*.sql` changes;
   code-only deploys skip this entirely:
   - Resolve the DB path from the server .env (default is
     `./data/app.sqlite`, relative to DEPLOY_PATH):
     `DB=$(grep ^DATABASE_PATH= .env | cut -d= -f2-); DB=${DB:-./data/app.sqlite}`
     and prefix DEPLOY_PATH if it is relative.
   - `sudo mkdir -p /var/backups` and set
     `BAK=/var/backups/${DEPLOY_SERVICE}-pre-$(date +%F-%H%M%S).db`.
   - Live backup (service stays up — the app runs WAL with a
     5s busy timeout). Never `cp "$DB"` alone: that misses the
     WAL and can be inconsistent. Prefer sqlite3 (mode aot
     always has it — the first deploy installs it):
     `sudo sqlite3 "$DB" ".backup $BAK"`. In jit mode only,
     if sqlite3 is not installed on the server (the first
     deploy does not install it there), use the Bun that runs
     the app (add `sudo env` if the DB is not readable as
     your SSH user):
     `DB="$DB" BAK="$BAK" bun -e 'const {Database}=require("bun:sqlite"); const db=new Database(process.env.DB,{readonly:true}); db.exec("PRAGMA busy_timeout=5000"); db.query("VACUUM INTO ?").run(process.env.BAK)'`
   - Verify the backup exists and passes
     `PRAGMA integrity_check`. If the backup fails, STOP —
     do not ship a migration without one.
   - Rotate after a verified backup: keep max 3 dumps, delete
     the oldest in the same cycle:
     `ls -1t /var/backups/${DEPLOY_SERVICE}-pre-* | tail -n +4 | while IFS= read -r f; do rm -f "$f"; done`
3. Update — branch by mode:
   - jit: `git pull`, `bun install`, `bun run build`, then
     `sudo systemctl restart DEPLOY_SERVICE` (new migrations
     apply automatically at startup).
   - aot: build the new binary locally from the clean tree
     (same container build as prompts/deploy-systemd.md —
     oven/bun:1.5 there is load-bearing: `bun compile`, the
     AOT compiler, needs Bun 1.5.0+; older Bun's
     `bun build --compile` bytecode mode is NOT aot —
     server arch from `uname -m` over SSH, `--platform
     linux/<arch>`, oven/bun:1.5, `bun install
     --frozen-lockfile && bun run build && bun compile
     src/index.ts --outfile server`; non-zero exit = STOP,
     compile warnings are not failures). Ship it fondasi-style:
     `scp server <DEPLOY_SSH>:/tmp/<service>-server.new` and
     verify the hash matches. Then on the server: snapshot the
     currently synced runtime files for rollback
     (`cp -r migrations migrations.prev; cp -r dist dist.prev`
     — needed only until migrations/assets are embedded in
     the binary), `sudo systemctl stop DEPLOY_SERVICE`,
     `sudo cp <DEPLOY_PATH>/server <DEPLOY_PATH>/server.prev`,
     `sudo cp /tmp/<service>-server.new <DEPLOY_PATH>/server.new`,
     `sudo mv <DEPLOY_PATH>/server.new <DEPLOY_PATH>/server`,
     `chmod 755`, sync `migrations/` + `dist/`
     (`rsync -az`), then `sudo systemctl start DEPLOY_SERVICE`.
4. Data SQL — only if step 1 found a data `*.sql` file (one
   outside `migrations/`; migrations themselves never run
   manually, they apply at startup):
   Apply LIVE — never stop the service for it: SQLite WAL
   serializes the writer, so set a busy timeout and let it
   wait instead of failing:
   `(echo "PRAGMA busy_timeout=5000;"; cat file.sql) | sqlite3 "$DB"`
   (transfer the file first in aot mode: `scp file.sql
   <DEPLOY_SSH>:/tmp/`; in jit mode it is already in the
   clone after the pull. jit without sqlite3 on the server:
   pipe the same SQL through the Bun one-liner from step 2's
   fallback instead — read the file into db.exec only after
   setting busy_timeout.)
5. Gated verify (stop/report on any failure):
   - `systemctl is-active DEPLOY_SERVICE` must be active.
     If DEPLOY_LITESTREAM is file or s3 (see
     prompts/setup-litestream.md), `litestream` must also be
     active — it tails the WAL and must never be stopped,
     disabled, or removed during an update.
   - Poll `http://localhost:$DEPLOY_PORT/health` with retry
     until 200 (not a single shot — first hits after a
     restart pay cold-start costs). Check
     `journalctl -u DEPLOY_SERVICE` on suspicion (e.g. a failed
     `[migrate] applied ...` line).
   - Warm-up so the first real visitor never pays it: hit `/`
     plus your 2–3 slowest/key pages via localhost (find them
     by `durationMs` in the request logs). In aot mode `/`
     returning 200 also proves the new binary loads the synced
     dist/ manifest correctly.
   - Spot-check 1–2 key pages on the real domain (status 200 +
     one content marker each, e.g. a headline on `/`, a
     username on `/dashboard`).
6. Rollback (if 4/5 fails):
   - jit: `git checkout $OLD`, `bun install`, `bun run build`,
     restart, and re-verify.
   - aot: stop the service, `cp server.prev server` (verify
     the hash recorded in step 1), restore the snapshot dirs
     (`migrations.prev` → `migrations/`, `dist.prev` →
     `dist/`), start, and re-verify.
   If migrations were applied and the DB/schema is suspect,
   code rollback is NOT enough in either mode: stop the
   service, restore the newest pre-update backup over the DB
   path (`sudo cp "$BAK" "$DB"`), delete any stale `"$DB-wal"` /
   `"$DB-shm"` so an old WAL cannot replay over the restore,
   then start the old code (per mode above) and re-verify.
   Report which restore source was used.
7. Record the deploy: rewrite DEPLOY_MODE (if it was missing)
   and DEPLOY_COMMIT (the new HEAD: server `git rev-parse
   HEAD` in jit mode, local in aot mode) in deploy.env,
   preserving every other line exactly — never overwrite
   DEPLOY_DOMAIN or DEPLOY_LITESTREAM. Then tell me the old ->
   new commit, the mode, whether a backup was taken (and
   kept, with its path), and the health results.
