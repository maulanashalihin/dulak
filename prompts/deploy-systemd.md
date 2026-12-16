# First deploy — systemd (bare VPS)

No placeholders to edit first: invoke it in your AI agent (omp.sh, Claude Code, Cursor, etc.) as `@prompts/deploy-systemd.md`, optionally with values alongside (e.g. "ssh root@203.0.113.5, domain app.example.com"). Values given at invocation win; anything missing is resolved in step 0 — repo from the local git remote, install path derived, the app port found by scanning for a free one in step 2 (never asked, unless I explicitly request a specific port), SSH and domain asked, never guessed.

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
3. Install Bun (curl -fsSL https://bun.sh/install | bash).
4. Clone the repo to the install path. If that path already
   exists and is not an empty dir or a checkout of this repo,
   use the next free suffix (/opt/<repo-name>-2, -3, ...)
   everywhere below instead.
5. Run `bun install` and `bun run build`.
6. Copy .env.example to .env and change these three lines:
   - PORT=<the port you chose>
   - NODE_ENV=production
   - APP_URL=https://your-domain.com (or http://SERVER_IP:<port> if no domain)
   Leave the rest as-is (DATABASE_PATH is relative, works anywhere).
7. Use the install path's basename, sanitized to [a-z0-9-]
   (lowercase, other characters -> -), as the service name. Do NOT
   use package.json's "name" field: it is "dulak" in every scaffold,
   so two projects would overwrite one dulak.service. Create
   /etc/systemd/system/<service>.service running
   `bun run src/index.ts` with WorkingDirectory set to the
   install path.
8. Enable and start the service.
9. If the port is not in UFW rules, allow it: sudo ufw allow <port>/tcp.
10. Verify: curl http://localhost:<port>/health should return 200.
11. Save these six lines to a file called `deploy.env` in my local
    project root (NOT on the server) and add it to .gitignore.
    Use the actual values from above (not the placeholders).
    DEPLOY_DOMAIN is the domain from above, or empty if I said
    "none" (prompts/setup-cloudflare.md fills it in later).
    DEPLOY_LITESTREAM is always empty here (the optional
    prompts/setup-litestream.md fills it in later):
    ```
    DEPLOY_SSH=<the USER@SERVER_IP from above>
    DEPLOY_PATH=<the install path from above>
    DEPLOY_SERVICE=<the service name from step 7>
    DEPLOY_PORT=<the free port you found in step 2>
    DEPLOY_DOMAIN=<the domain from above, or empty>
    DEPLOY_LITESTREAM=
    ```
12. Tell me the status, the port used, and any issues.

After the agent finishes, your app is live on the chosen port.
For HTTPS through Cloudflare, follow prompts/setup-cloudflare.md
(it reads deploy.env, asks for the domain if needed, and uses
the `cf` CLI). Without Cloudflare, use this follow-up prompt instead:

> Now set up a reverse proxy for HTTPS. Use Caddy in front of
> the app port, with automatic TLS for your-domain.com.

Optional: for continuous SQLite backup (point-in-time recovery),
follow prompts/setup-litestream.md.
