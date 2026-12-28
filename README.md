# Personal page

Static site in `public/`: `index.html`, `styles.css`, `script.js`. No build step; fonts and media are in `public/assets/`.

Hosted on Cloudflare as a Worker with static assets (`wrangler.jsonc`). `worker.js` answers `/api/visits`, the shared visit count behind the piano on the About page, and stores it in a KV namespace bound as `VISITS`.

To view it without the counter, open `public/index.html` in a browser.
