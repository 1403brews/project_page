// Cloudflare Pages Function for the piano visit counter.
// Needs a KV namespace bound to this project under the variable name VISITS.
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

export async function onRequestGet({ env }) {
  return reply(await read(env));
}

export async function onRequestPost({ env }) {
  const count = (await read(env)) + 1;
  await env.VISITS.put(KEY, String(count));
  return reply(count);
}
