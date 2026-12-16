# First deploy — Docker

No placeholders to edit first: invoke it in your AI agent (omp.sh, Claude Code, Cursor, etc.) as `@prompts/deploy-docker.md`, optionally with values alongside (e.g. "ssh root@203.0.113.5, domain app.example.com"). Values given at invocation win; anything missing is resolved in step 0 — repo from the local git remote, install path derived, the app port found by scanning for a free one in step 2 (never asked, unless I explicitly request a specific port), SSH and domain asked, never guessed.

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

Security: the container starts as root only to fix the ./data bind-mount
ownership, then drops to a non-root user (bun, UID 1000) before the app
starts. No manual permission setup needed — the entrypoint handles it.

Deploy my Dulak app on my VPS using Docker. Here are the details:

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
3. Install Docker and Docker Compose if not already installed.
4. Clone the repo to the install path. If that path already
   exists and is not an empty dir or a checkout of this repo,
   use the next free suffix (/opt/<repo-name>-2, -3, ...)
   everywhere below instead.
5. Copy .env.example to .env and change these three lines:
   - PORT=<the port you chose>
   - NODE_ENV=production
   - APP_URL=https://your-domain.com (or http://SERVER_IP:<port> if no domain)
   Leave the rest as-is (DATABASE_PATH is relative, works anywhere). The docker-compose.yml reads PORT from .env automatically — no need to edit the compose file.
6. Run `docker compose up -d --build`.
7. Wait for the container to be healthy (check with `docker compose ps`).
8. If the port is not in UFW rules, allow it: sudo ufw allow <port>/tcp.
9. Verify: curl http://localhost:<port>/health should return 200.
   Also confirm the app runs as non-root: docker compose exec app id
   should output uid=1000(bun), NOT uid=0(root).
10. Save these three lines to a file called `deploy.env` in my local
    project root (NOT on the server) and add it to .gitignore.
    Use the actual values from above (not the placeholders):
    ```
    DEPLOY_SSH=<the USER@SERVER_IP from above>
    DEPLOY_PATH=<the install path from above>
    DEPLOY_PORT=<the settled port from step 2>
    ```
11. Tell me the status, the port used, and any issues.

After the agent finishes, your app is live on the chosen port inside a
container. For HTTPS, use the same reverse proxy prompt as the
systemd path:

> Now set up a reverse proxy for HTTPS. Use Caddy in front of
> the app port, with automatic TLS for your-domain.com.
