# First deploy — systemd (bare VPS, JIT or AOT binary)

No placeholders to edit first: invoke it in your AI agent (omp.sh, Claude Code, Cursor, etc.) as `@prompts/deploy-systemd.md`, optionally with values alongside (e.g. "ssh root@203.0.113.5, domain app.example.com, mode aot"). Values given at invocation win; anything missing is resolved in step 0 — repo from the local git remote, install path derived, the app port found by scanning for a free one in step 2 (never asked, unless I explicitly request a specific port), SSH and domain asked, never guessed.

Placeholders (only if you supply them yourself):

- `USER@SERVER_IP` → your SSH login (e.g. root@203.0.113.5)
- `YOUR_USER/YOUR_REPO` → your GitHub repo (e.g. maulanashalihin/dulak)
- `your-domain.com` → your domain (or "none" if no domain yet)
- `/opt/<repo-name>` → where to install on the server (default: the
  repo name from the GitHub repo below, so multiple projects on one
  VPS do not collide in /opt)
- `APP_PORT` → a specific port only when I explicitly request
  one (used exactly as given if free; if busy, step 2 stops
  and asks me for another). If omitted, step 2 scans upward
  from 4000 for the first free port — never ask me.
- `DEPLOY_MODE` → `jit` or `aot`, only when I explicitly request
  one. `jit` runs the app with Bun from a clone on the server
  (the default). `aot` ships a `bun compile` binary built
  locally, fondasi-style: no Bun and no source clone on the
  server at runtime.

Deploy my Dulak app on my VPS using systemd (no Docker). Here are
the details:

- SSH: ssh USER@SERVER_IP (step 0 asks if not given at invocation)
- GitHub repo: https://github.com/YOUR_USER/YOUR_REPO.git (step 0
  derives it from the local git remote if not given)
- Domain: your-domain.com (or "none" if no domain yet; step 0 asks
  if not given at invocation — never infer it)
- Install path: /opt/<repo-name> (repo name from the GitHub repo
  above; change only if that path is already taken on the server)
- App port: APP_PORT (only if I explicitly request a specific
  port; otherwise step 2 finds a free one — never ask me)
- Mode: DEPLOY_MODE (`jit` unless I say `aot`; step 0 asks if not
  given at invocation — never infer it from the repo)

Steps:
0. Collect missing inputs first (stop and wait for my
   answers where it says ask):
   - GitHub repo: use the one I gave at invocation if any;
     otherwise derive it locally from this project root with
     `git remote get-url origin` (https or git@github.com:
     owner/repo form), show me the derived owner/repo, and
     clone via its canonical https://github.com/owner/repo.git.
     If there is no usable origin remote, ask me instead.
   - SSH target: use the `user@host` I gave at invocation if
     any; otherwise ASK me "SSH ke server mana?
     (e.g. root@203.0.113.5)" and wait. Never infer it.
   - Domain: use the domain/subdomain/hostname I gave at
     invocation if any; otherwise ASK me
     "Domain/subdomain/hostname apa? (or 'none' if no domain
     yet)" and wait. Never infer it from git, .env, or
     anywhere else. Normalize by stripping scheme/path/port;
     keep "none" as no domain.
   - Install path defaults to /opt/<repo-name>; do not ask
     about it unless I want a custom value. Do NOT ask about
     the app port — step 2 finds a free one, unless I
     explicitly requested a specific port.
   - Mode: use `aot` only if I said so at invocation (or in
     this conversation). Otherwise ASK me "Mode deploy:
     jit (Bun di server, clone repo) atau aot (binary
     hasil bun compile seperti fondasi)?" and wait. Never
     infer it. The settled mode is saved to deploy.env in
     step 9 and drives every `prompts/update-systemd.md` run.
1. SSH into the server.
2. Settle the app port FIRST, before installing or cloning
   anything — never assume a port is free:
   - If I explicitly requested a specific port at invocation,
     use exactly that port. Check it with `ss -tln` (no LISTEN
     socket on it; `ss -tlnp | grep ":<port> "` must be
     empty). If it is busy, STOP and tell me what occupies it
     and ask me for another port — never silently substitute
     a different one.
   - If I did not request one, never ask me: start at 4000,
     check with `ss -tln`, scan upward one by one until a
     free port is found.
   That settled port is the app port for every step below.
3. Prepare the app on the server — branch by mode:
   - **jit**: install Bun on the server (curl -fsSL
     https://bun.sh/install | bash). Clone the repo to the
     install path (if that path already exists and is not an
     empty dir or a checkout of this repo, use the next free
     suffix (/opt/<repo-name>-2, -3, ...) everywhere below
     instead). Run `bun install` and `bun run build` there.
   - **aot**: no Bun and no clone on the server. Build the
     Linux binary LOCALLY, fondasi-style (`bun compile` can
     only build for the host platform, so a Mac-built binary
     will not run on a Linux VPS). `bun compile` (the AOT
     compiler) requires **Bun 1.5.0 or newer** on the machine
     or container that builds it — older Bun only has
     `bun build --compile`, whose executables are bytecode
     bundles that still run on the JIT and are NOT aot mode.
     This is a build-time requirement only: the shipped
     binary needs no Bun at runtime, and jit mode keeps
     working on older Bun (>=1.4, per package.json engines):
     - Local tree must be clean first (`git status --short`
       empty) — the binary is built from the working tree and
       step 9 records that commit as DEPLOY_COMMIT.
     - Determine the server arch: `ssh <target> uname -m`
       (`x86_64` → `linux/amd64`; `aarch64`/`arm64` →
       `linux/arm64`).
     - Build in a Linux container matching that arch, from
       the local project root:
       `docker run --rm --platform linux/<arch> -v "$PWD:/app" -w /app oven/bun:1.5 sh -c 'bun install --frozen-lockfile && bun run build && bun compile src/index.ts --outfile server'`
       (warnings during compile, e.g. unresolved optional
       dynamic imports inside dependencies, are not failures;
       a non-zero exit is. This creates a `server` binary in
       the local tree — add `server` to .gitignore.)
     - If Docker is unavailable locally, fall back to
       building ON the server in a throwaway clone (/tmp
       dir): install Bun there temporarily (verify `bun
       --version` prints 1.5.0 or newer before compiling;
       `bun upgrade` if it is older), clone, same three
       commands, take the binary, then delete the temp clone.
       Never leave the temp clone or a build-time Bun install
       as the runtime path — the systemd unit in step 5 runs
       only the binary.
     - On the server: install sqlite3 (`apt-get install -y
       sqlite3` or the distro equivalent) — mode aot has no
       Bun runtime there, and updates need sqlite3 for
       backups and data SQL. Create `<install path>/data`
       (the DB lives at ./data/app.sqlite relative to the
       working directory; uploads at ./data/uploads).
     - Ship it: `scp server <target>:/tmp/<service>-server`,
       verify the hash matches (`sha256sum` local vs server),
       then `cp /tmp/<service>-server <install path>/server`
       and `chmod 755`.
     - REQUIRED today: `bun compile` embeds code only, and
       the app still reads `migrations/` and `dist/` from
       disk at startup (they only drop out once those are
       embedded in code). Sync them alongside the binary,
       fondasi `web/static` style: `rsync -az migrations/
       dist/ <target>:<install path>/` (scp -r is fine too).
4. Copy .env.example to .env at the install path and change
   these three lines:
   - PORT=<the port you chose>
   - NODE_ENV=production
   - APP_URL=https://your-domain.com (or http://SERVER_IP:<port> if no domain)
   Leave the rest as-is (DATABASE_PATH is relative, works anywhere).
   In jit mode Bun autoloads this .env from the working
   directory. In aot mode the compiled binary does NOT read
   .env itself — step 5 injects it via systemd EnvironmentFile.
5. Use the install path's basename, sanitized to [a-z0-9-]
   (lowercase, other characters -> -), as the service name. Do NOT
   use package.json's "name" field: it is "dulak" in every scaffold,
   so two projects would overwrite one dulak.service. Create
   /etc/systemd/system/<service>.service with WorkingDirectory
   set to the install path, running per mode:
   - jit: `bun run src/index.ts` (as before).
   - aot: ExecStart=<install path>/server, plus
     EnvironmentFile=<install path>/.env.
6. Enable and start the service.
7. If the port is not in UFW rules, allow it: sudo ufw allow <port>/tcp.
8. Verify: curl http://localhost:<port>/health should return 200.
   In aot mode ALSO curl http://localhost:<port>/ and expect
   200 — it proves the compiled bundle loads the synced
   dist/ manifest correctly.
9. Save these eight lines to a file called `deploy.env` in my local
   project root (NOT on the server) and add it to .gitignore.
   Use the actual values from above (not the placeholders).
   DEPLOY_DOMAIN is the domain from above, or empty if I said
   "none" (prompts/setup-cloudflare.md fills it in later).
   DEPLOY_LITESTREAM is always empty here (the optional
   prompts/setup-litestream.md fills it in later).
   DEPLOY_COMMIT is the local `git rev-parse HEAD` at build
   time (`git rev-parse HEAD` in the server clone in jit mode):
   ```
   DEPLOY_SSH=<the USER@SERVER_IP from above>
   DEPLOY_PATH=<the install path from above>
   DEPLOY_SERVICE=<the service name from step 5>
   DEPLOY_PORT=<the free port you found in step 2>
   DEPLOY_DOMAIN=<the domain from above, or empty>
   DEPLOY_LITESTREAM=
   DEPLOY_MODE=<jit|aot>
   DEPLOY_COMMIT=<full commit hash>
   ```
10. Tell me the status, the mode and port used, and any issues.

After the agent finishes, your app is live on the chosen port.
For HTTPS through Cloudflare, follow prompts/setup-cloudflare.md
(it reads deploy.env, asks for the domain if needed, and uses
the `cf` CLI). Without Cloudflare, use this follow-up prompt instead:

> Now set up a reverse proxy for HTTPS. Use Caddy in front of
> the app port, with automatic TLS for your-domain.com.

Optional: for continuous SQLite backup (point-in-time recovery),
follow prompts/setup-litestream.md.
