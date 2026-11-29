import { fetchAtomRecords } from "./atom.js";
import { handleOAI } from "./oai.js";
import { xmlResponse, protocolError } from "./utils.js";

const CACHE_KEY = "https://indrastra-oai-cache.internal/records";

async function loadRecords(env, ctx) {
  const ttl = Number(env.CACHE_TTL_SECONDS || 300);
  const cache = caches.default;
  const cachedReq = new Request(CACHE_KEY);
  const cached = await cache.match(cachedReq);
  if (cached) {
    try {
      return await cached.json();
    } catch {}
  }
  const records = await fetchAtomRecords(env);
  const response = new Response(JSON.stringify(records), {
    headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` }
  });
  ctx.waitUntil(cache.put(cachedReq, response));
  return records;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, OPTIONS",
        "access-control-allow-headers": "content-type"
      }});
    }
    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405, headers: { "allow": "GET, OPTIONS" } });
    }
    try {
      const records = await loadRecords(env, ctx);
      const xml = await handleOAI(url.searchParams, records, env);
      return xmlResponse(xml);
    } catch (error) {
      const base = env.BASE_URL || "https://oai.indrastra.com/";
      const xml = protocolError(base, "noRecordsMatch", "The repository source is temporarily unavailable.");
      return xmlResponse(xml, 503);
    }
  }
};
