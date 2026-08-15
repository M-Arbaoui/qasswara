import { serve } from "@hono/node-server";
import { Hono } from "hono";
import "dotenv/config";

/**
 * Local backend for QASWARA's WarEra API proxy.
 *
 * This replaces the Vercel serverless function approach (api/warera/[...path].ts,
 * now removed — see QASWARA_Backend_Migration.md). That approach required
 * `vercel dev`, which needs Vercel account authentication and network access to
 * Vercel's own platform — both unavailable in some environments (documented in
 * QASWARA_Vercel_Dev_Evidence.md). This Hono server has no such dependency: it's
 * a plain Node process, runs anywhere Node runs, no login required.
 *
 * Logic moved over unchanged from the old handler: forward the tRPC method +
 * input param to the real upstream, with the same headers, same error handling
 * (never leak the raw upstream error, never expose credentials to the browser).
 */

const UPSTREAM_BASE = process.env.WARERA_UPSTREAM_BASE ?? "https://gateway.warerastats.io/trpc/";
const PORT = Number(process.env.WARERA_PROXY_PORT ?? 3001);

const app = new Hono();

app.get("/api/warera/*", async (c) => {
  const method = c.req.path.replace(/^\/api\/warera\//, "");
  const input = c.req.query("input") ?? "{}";
  const upstreamUrl = `${UPSTREAM_BASE}${method}?input=${encodeURIComponent(input)}`;

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Origin: "https://app.warera.io",
        // If a future endpoint needs a key, it goes here from an env var —
        // never from the client:
        // "X-API-Key": process.env.WARERA_API_KEY ?? "",
      },
    });

    const body = await upstreamResponse.text();
    return c.body(body, upstreamResponse.status as 200, { "content-type": "application/json" });
  } catch (err) {
    // Never leak the raw error to the browser — normalized shape only.
    console.error(`[warera-proxy] upstream request failed for ${method}:`, err);
    return c.json({ error: "Upstream WarEra API request failed." }, 502);
  }
});

app.get("/health", (c) => c.json({ status: "ok", upstream: UPSTREAM_BASE }));

console.log(`[warera-proxy] listening on http://localhost:${PORT}, forwarding to ${UPSTREAM_BASE}`);
serve({ fetch: app.fetch, port: PORT });
