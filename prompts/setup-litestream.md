# Optional — Litestream continuous SQLite replication (systemd)

No editing needed. Invoke it in your AI agent as `@prompts/setup-litestream.md`.
Optional: the app runs fine without it. Litestream tails the
WAL and replicates the database continuously (point-in-time
recovery, seconds of data loss instead of a day), complementing
the pre-update backup in prompts/update-systemd.md.

It reads deploy.env (written by prompts/deploy-systemd.md)
for the SSH address, install path, service, and port, and
saves the chosen mode there as DEPLOY_LITESTREAM=file|s3|none
(same shared file prompts/update-systemd.md reads).

Set up Litestream for my Dulak app on the systemd VPS.

Steps:

1. Read `deploy.env` in my local project root (NOT on the
   server). It must contain DEPLOY_SSH, DEPLOY_PATH,
   DEPLOY_SERVICE, and DEPLOY_PORT. If it is missing or
   incomplete, stop and tell me to run the first-deploy prompt
   (prompts/deploy-systemd.md) first.

2. Mode: if DEPLOY_LITESTREAM is already file or s3, show it
   to me and verify the existing setup (the checks in step 7)
   instead of reinstalling — only change config if I confirm
   a switch.
   If it is missing, empty, or none, STOP and ask me (wait
   for my answer):
   - `file` — replica on the same server
     (file:///var/backups/litestream). No signup, instant
     local recovery, survives DB corruption, but NOT VPS or
     disk loss.
   - `s3` — true offsite replica (survives VPS loss). Needs
     a bucket first: R2 is recommended (free tier, zero egress
     fees, region: auto) or any S3-compatible store. If I
     pick s3, also ask me for the endpoint URL, bucket, and
     region (non-secret). If I have no bucket yet, stop and
     tell me to create one, then re-run this prompt.
   - `none` — no continuous replication. Save
     DEPLOY_LITESTREAM=none in deploy.env (just below) and stop;
     report that only the pre-update backups from
     update-systemd.md apply.
   Save the chosen mode before touching the server by
   adding/replacing exactly one line in local deploy.env,
   keeping every other line untouched:
   DEPLOY_LITESTREAM=<file|s3|none>
   Never put S3 keys or any secret in deploy.env or in chat.

3. Server prep (SSH to DEPLOY_SSH): resolve the absolute DB
   path from the server .env (`DATABASE_PATH`, default
   `./data/app.sqlite` relative to DEPLOY_PATH) and confirm
   the file exists. The app runs the DB in WAL mode, which
   Litestream requires. Read the app unit
   (`systemctl cat DEPLOY_SERVICE`) and note whether it sets
   User= — Litestream runs as that same user (omit User= if
   the app runs as root).

4. Install Litestream on the server: `uname -m` picks the
   asset (amd64/arm64). Download the latest stable release
   tarball from github.com/benbjohnson/litestream releases
   (litestream.io lists the current stable), extract the
   `litestream` binary to /usr/local/bin, `chmod +x`, and
   verify `litestream version`. Record the version for your
   report. If the download fails, stop and report — do not
   improvise another source.

5. Config /etc/litestream.yml (mode 600, owned by the app
   user from step 3 — it may reference secrets):
   - path: <the absolute DB path from step 3>
   - sync-interval: 10s, retention: 72h,
     retention-check-interval: 1h
   - file mode: one replica `url: file:///var/backups/litestream`
     (`sudo mkdir -p /var/backups/litestream`, owned by the
     app user).
   - s3 mode: one replica
     `url: s3://<bucket>/<db-basename>` with
     `endpoint: ${S3_ENDPOINT}`,
     `access-key-id: ${S3_ACCESS_KEY}`,
     `secret-access-key: ${S3_SECRET_KEY}`, and
     `region: auto` for R2 (the region I gave for other
     providers). Secrets go in /etc/litestream.env (mode 600),
     NOT inline: create it with empty
     S3_ENDPOINT=/S3_ACCESS_KEY=/S3_SECRET_KEY= lines, tell
     me to fill the values myself over SSH, and wait until I
     confirm — verify only that the values are non-empty,
     never print them.

6. Service /etc/systemd/system/litestream.service:
   ```
   [Unit]
   Description=litestream SQLite replication
   After=network.target DEPLOY_SERVICE.service

   [Service]
   Type=simple
   User=<same as app from step 3; omit if app runs as root>
   # s3 mode only:
   EnvironmentFile=/etc/litestream.env
   ExecStart=/usr/local/bin/litestream replicate -config /etc/litestream.yml
   Restart=on-failure
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```
   Then `sudo systemctl daemon-reload && sudo systemctl enable --now litestream`.
   Starting it live against the running app is expected —
   it only tails the WAL. Never stop the app for this unless
   Litestream errors demand it.

7. Verify (do not skip): `systemctl is-active litestream`
   is active; `litestream snapshots -config /etc/litestream.yml`
   lists snapshots (consult `litestream snapshots --help` —
   flags vary by version). Restore drill: restore to
   /tmp/litestream-restore-test.sqlite (check
   `litestream restore --help` for the exact flags; NEVER
   restore over the production DB in this drill), confirm
   `PRAGMA integrity_check` returns ok on the test file
   (sqlite3 if present, else a read-only bun:sqlite query),
   then delete the test file. If ANY of this fails: disable
   and remove the half-working service (`systemctl disable
   --now litestream`, remove unit/config and litestream.env), set
   DEPLOY_LITESTREAM=none in deploy.env, and report the
   exact failure — never leave a broken replicator behind
   or claim backup protection you did not verify.

8. Restore procedure (for later disasters — include it in
   your report, do not execute it now): confirm with me
   first (it replaces the DB), stop DEPLOY_SERVICE and
   litestream, move the current DB plus any -wal/-shm aside,
   `litestream restore` the replica to the DB path (flags
   per `litestream restore --help`), `PRAGMA
   integrity_check`, start the app, verify /health, then
   start litestream.

9. Disable (only if I ask): `systemctl disable --now
   litestream`, remove the unit and /etc/litestream.yml
   (and /etc/litestream.env in s3 mode), daemon-reload, and
   set DEPLOY_LITESTREAM=none in deploy.env. Keep replica
   data unless I explicitly say to delete it.

10. Tell me: mode saved, Litestream version, service active,
    snapshots seen, restore-drill result, and any issues.
