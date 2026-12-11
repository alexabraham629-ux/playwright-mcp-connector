# Playwright MCP connector (for Claude)

Runs Microsoft's Playwright MCP server (headless Chromium) behind a secret-link gateway.
Only `https://<your-app>.onrender.com/<ACCESS_TOKEN>/mcp` works; every other path returns 404.

## Deploy on Render (free plan)
1. Sign in at https://render.com with GitHub.
2. New → Blueprint → choose this repo → Apply.
3. When asked for ACCESS_TOKEN, paste a long random string (letters/numbers only, 24+ characters).
4. Wait for "Live". Check `https://<your-app>.onrender.com/healthz` shows `ok`.

## Add to Claude
Settings → Connectors → Add custom connector
- Name: Playwright
- URL: `https://<your-app>.onrender.com/<ACCESS_TOKEN>/mcp`

## Notes
- Free plan sleeps after 15 minutes idle; the first call after that takes about a minute.
- 512 MB memory: heavy pages may crash Chromium. Upgrade to Starter if that happens.
- Anyone with the full URL can drive this browser. Keep the token private; change it in Render to revoke access.
