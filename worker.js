// Cloudflare Worker for the site. Static files are served from the repo root;
// this script only answers the piano visit counter at /api/visits.
// GET returns the count; POST adds one and returns the new count.

const KEY = 'count';

function reply(count) {
  return new Response(JSON.stringify({ count }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function read(env) {
  const n = parseInt(await env.VISITS.get(KEY), 10);
  return Number.isFinite(n) ? n : 0;
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/api/visits') return env.ASSETS.fetch(request);

    if (request.method === 'GET') return reply(await read(env));
    if (request.method === 'POST') {
      const count = (await read(env)) + 1;
      await env.VISITS.put(KEY, String(count));
      return reply(count);
    }
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, POST' } });
  },
};
