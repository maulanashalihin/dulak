# After first deploy — Cloudflare setup (recommended, cf CLI)

No editing needed. Invoke it in your AI agent as `@prompts/setup-cloudflare.md`.
It reads deploy.env (written by prompts/deploy-systemd.md) for
the SSH address, install path, service, and app port. If
deploy.env has no domain yet, it asks you for one and saves it
there as DEPLOY_DOMAIN (same file prompts/update-systemd.md
reads, so all prompts share one deploy.env).

Uses the Cloudflare CLI (`cf`) on this local machine — not an
API token, not the raw REST API, not wrangler. Never ask me
to paste a token into chat or into any file.

Set up Cloudflare as the reverse proxy for my Dulak app.

Steps:

1. Read `deploy.env` in my local project root (NOT on the server).
   It must contain DEPLOY_SSH, DEPLOY_PATH, DEPLOY_SERVICE, and
   DEPLOY_PORT. The server IP is the part of DEPLOY_SSH after
   `@`. If the file is missing or incomplete, stop and tell me
   to run the first-deploy prompt (prompts/deploy-systemd.md)
   first. Also confirm deploy.env is in .gitignore.

2. Domain: if DEPLOY_DOMAIN is set in deploy.env, show it to me
   and use it. If it is missing or empty, STOP and ask me:
   "Domain/subdomain apa yang mau dipakai? (e.g. app.example.com
   or example.com)" — wait for my answer before continuing. If
   I say none/no domain yet, stop here. Normalize my answer
   (strip https://, http://, any trailing path or port), then
   save it locally by adding/replacing exactly one line in
   deploy.env, keeping every other line untouched:
   ```
   DEPLOY_DOMAIN=<the hostname you asked for>
   ```

3. Make sure the Cloudflare CLI is installed and logged in on
   this local machine (not on the server):
   - Check `command -v cf` and `cf --version`. If cf is missing,
     install it globally per the official docs
     (https://developers.cloudflare.com/cf/):
     `npm install --global cf` (alternatives: `pnpm add --global cf`
     or `yarn global add cf`), then re-check the version.
   - Check login with `cf auth whoami`. Continue only if it
     reports authenticated: true.
   - If not logged in, run `cf auth login` and hand the
     interactive OAuth/browser step to me — wait until I
     finish it, then re-run `cf auth whoami` and continue
     only if it passes. Do not proceed past this step logged
     out, and never fall back to asking for an API token.
   - Before each mutating command, discover it instead of
     guessing: `cf cli search "<task>"`, then
     `cf schema <command...>` (and `<command> --help`).
     Keep cf cli/docs search queries anonymous (task and
     resource type only — no domain, token, or account names).
     Every cf command prints JSON; use `--dry-run` first
     where supported.

4. Find the zone: list zones with `cf zones list` and pick the
   zone whose name is the longest suffix of DEPLOY_DOMAIN
   (app.example.com -> example.com). Remember:
   - ZONE = that zone (name or ID, as --zone accepts either)
   - RECORD_NAME = "@" for the apex, otherwise DEPLOY_DOMAIN
     with the ".<zone>" suffix removed (app, or app.sub for
     a nested subdomain)
   If no zone matches, stop and tell me the domain is not in
   my Cloudflare account yet (nameservers not migrated?).

5. DNS: check existing records first with
   `cf dns records list --zone <ZONE>`.
   - No A record for DEPLOY_DOMAIN: create it proxied
     (orange cloud), dry-run first:
     `cf dns records create --zone <ZONE> --body '{"type":"A","name":"<RECORD_NAME>","content":"<SERVER_IP>","proxied":true,"ttl":1}'`
   - A record already there with the right IP and proxied:
     leave it. Wrong IP or not proxied: update that one record
     (check `cf schema dns records edit` first) to the same
     shape. Never create a duplicate, never touch other records.

6. SSL/TLS mode must be Flexible: the edge terminates TLS and
   talks plain HTTP to the origin on DEPLOY_PORT (the app has
   no TLS of its own). Dry-run, then run, then verify:
   ```
   cf zones settings edit ssl --zone <ZONE> --body '{"value":"flexible"}'
   cf zones settings get ssl --zone <ZONE>
   ```
   The get must return flexible. If cf rejects it, report the
   exact error — do not silently leave another mode in place.

7. Origin Rule (zone ruleset, phase http_request_origin):
   - First read the current rules with
     `cf rulesets entrypoint get http_request_origin --zone <ZONE>`
     and preserve any unrelated rules I already have.
   - Add exactly this rule (skip or update if an equivalent
     rule already exists — never duplicate it):
     - description: Dulak app <DEPLOY_DOMAIN> -> origin port <DEPLOY_PORT>
     - expression: `(http.host eq "<DEPLOY_DOMAIN>")`
     - action: `route`
     - action_parameters: `{"origin": {"port": <DEPLOY_PORT>}}`
   - Do NOT set a DNS-record override (origin.host) to the
     domain itself — the proxied A record from step 5 already
     resolves to the server. A Host-header override to the
     same hostname is Enterprise-only and redundant here (the
     expression only matches that exact host, so the origin
     already receives Host: <DEPLOY_DOMAIN>); include
     `"host_header": "<DEPLOY_DOMAIN>"` only if the zone's
     plan accepts it, and if cf rejects it for the plan,
     retry without it.
   - Apply with `cf rulesets rules create <entrypoint-id>
     --zone <ZONE> --body '<rule JSON>'` (or entrypoint
     replace keeping the preserved rules) — check
     `cf schema rulesets rules create` first, dry-run first,
     then re-run the entrypoint get to verify the rule.

8. Server APP_URL: SSH to DEPLOY_SSH, cd to DEPLOY_PATH, and
   check .env. If APP_URL is not `https://<DEPLOY_DOMAIN>`,
   set it and restart the service
   (`sudo systemctl restart <DEPLOY_SERVICE>`; if
   DEPLOY_SERVICE is absent, restart the app the way it was
   deployed and say how). APP_URL drives the OAuth redirect,
   email links, and the scheme the app sees behind the proxy.

9. UFW on the server — the app port must be reachable ONLY
   from Cloudflare (security boundary: anyone who finds
   SERVER_IP:DEPLOY_PORT must hit a closed port; only proxied
   Cloudflare traffic gets in). In this order (never lock out
   SSH, never leave the site down):
   - `sudo ufw allow OpenSSH` — the only non-Cloudflare allow
     besides loopback/outgoing.
   - Fetch the current ranges with
     `curl -fsSL https://www.cloudflare.com/ips-v4` and
     `curl -fsSL https://www.cloudflare.com/ips-v6`. If either
     fetch fails or is empty, STOP — do not tighten without
     the authoritative list.
   - Allow EVERY fetched range on DEPLOY_PORT only, TCP only:
     `sudo ufw allow from <range> to any port <DEPLOY_PORT> proto tcp`
     (never UDP, never ports 80/443, never from anywhere).
     Confirm every range appears in `sudo ufw status`.
   - Close the default hole explicitly:
     `sudo ufw default deny incoming` and
     `sudo ufw default allow outgoing`. (Deleting the blanket
     rule below is not enough if the default input policy
     happens to be ACCEPT.)
   - Inspect `sudo ufw status numbered` and delete, from the
     bottom up (numbers shift as you delete), every rule that
     allows DEPLOY_PORT from Anywhere/anywhere (the v4 and v6
     lines are separate entries) left over from the first
     deploy. On a re-run, also delete DEPLOY_PORT allows
     whose CIDR is no longer in the current Cloudflare lists.
   - `sudo ufw --force enable` (or `sudo ufw reload` if UFW
     was already active).
   - Verify ALL of these; if any fails, report it — do not
     claim the port is Cloudflare-only:
     - a NEW SSH connection works;
     - from this local machine,
       `curl https://<DEPLOY_DOMAIN>/health` returns 200 (the
       Cloudflare path still works after tightening — if it
       does not, temporarily re-add the blanket allow, fix the
       Cloudflare rules, and only finish once the domain
       returns 200 with no blanket rule in place);
     - from this local machine,
       `curl --max-time 5 http://<SERVER_IP>:<DEPLOY_PORT>/health`
       times out or fails (direct access is blocked; test
       this locally, not via localhost on the server);
     - `sudo ufw status verbose` shows default deny incoming,
       the app port allowed only from the fetched Cloudflare
       ranges, and OpenSSH as the only other port allow.

10. Verify and report: app healthy on the server
    (http://localhost:<DEPLOY_PORT>/health), then
    `curl https://<DEPLOY_DOMAIN>/health` returns 200 (retry
    a few times for DNS propagation). Tell me: domain saved to
    deploy.env, DNS record, SSL mode, origin rule, APP_URL
    change if any, the step 9 UFW audit (default policy,
    DEPLOY_PORT sources, direct-access test), and any issues.
