# Sikha AI Assistant MCP

A starter remote MCP server for Gemini-compatible MCP clients, built on Cloudflare Workers and Streamable HTTP.

## Included tools
- `assistant_identity` — Sikha's assistant persona and capability boundaries.
- `calculate` — safe basic arithmetic.
- `get_current_time` — current UTC timestamp.
- `organize_text` — converts rough text into a checklist, numbered list, or compact text. This is deterministic formatting, not AI summarization.

## Important limitations
- This is a tool server, not a complete voice assistant or a clone of Stonic.
- It does not provide Android device control, background listening, speech synthesis, web search, or durable personal memory.
- Do not add private notes or personal data until authentication and private storage are configured.
- A public unauthenticated deployment lets anyone who discovers the URL call its tools. These starter tools are intentionally low-risk.

## Deploy from a phone
1. Create/sign in to a Cloudflare account: https://dash.cloudflare.com/
2. Create a GitHub repository named `sikha-ai-assistant-mcp`.
3. Upload the files from this ZIP to that repository (keep the `src` folder).
4. In Cloudflare, open Workers & Pages and create/import a Worker from the GitHub repository.
5. Let Cloudflare build and deploy it. If prompted for build settings, use:
   - Build command: `npm install`
   - Deploy command: `npx wrangler deploy`
6. Your MCP URL will look like:
   `https://sikha-ai-assistant-mcp.<your-cloudflare-subdomain>.workers.dev/mcp`

The exact URL is created by Cloudflare during deployment. It cannot be known before deployment.

## Test
Open the root URL in a browser. It should say the MCP server is running. The `/mcp` endpoint is for MCP clients; opening it directly in a browser is not a meaningful test.

## Connect to Gemini
If custom Connected Apps is enabled for your Google account:
1. Open `https://gemini.google.com` in a browser.
2. Settings → Connected Apps → Add a custom app.
3. Paste the deployed HTTPS `/mcp` URL.
4. Review the permissions and connect.
5. In chat, invoke the custom app by typing `@` and selecting it.

Google currently documents eligibility and regional restrictions for custom apps. If the option is missing in India, the server can still be used with another remote MCP client that supports Streamable HTTP.
