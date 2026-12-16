# First deploy — systemd (bare VPS)

Edit the five placeholders below, then invoke it in your AI agent (omp.sh, Claude Code, Cursor, etc.) as `@prompts/deploy-systemd.md`.

Placeholders to replace:

- `USER@SERVER_IP` → your SSH login (e.g. root@203.0.113.5)
- `YOUR_USER/YOUR_REPO` → your GitHub repo (e.g. maulanashalihin/dulak)
- `your-domain.com` → your domain (or "none" if no domain yet)
- `/opt/<repo-name>` → where to install on the server (default: the
  repo name from the GitHub repo below, so multiple projects on one
  VPS do not collide in /opt)
- `APP_PORT` → pick a port (e.g. 4000, 8084, 9090)

Deploy my Dulak app on my VPS using systemd (no Docker). Here are
the details:

- SSH: ssh USER@SERVER_IP
- GitHub repo: https://github.com/YOUR_USER/YOUR_REPO.git
- Domain: your-domain.com (or "none" if no domain yet)
- Install path: /opt/<repo-name> (repo name from the GitHub repo
  above; change only if that path is already taken on the server)
- App port: APP_PORT

Steps:
1. SSH into the server.
2. Install Bun (curl -fsSL https://bun.sh/install | bash).
3. Check if the app port is already in use (ss -tlnp | grep APP_PORT).
   If it is, pick the next available port and use that instead.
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
    DEPLOY_PORT=<the port you chose in step 3>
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
