# Afro Shop

A German and English demo for exploring African shops in Berlin. The storefront uses sample inventory and saves the basket, favorites and demo orders in browser storage. No payments or orders are sent.

## Preview

From the repository root, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory outputs`.

- [Mobile storefront](http://127.0.0.1:4173/mobile.html)
- [Responsive storefront](http://127.0.0.1:4173/)

The app needs no build step. Keep mobile.html identical to index.html for existing links. All runtime assets are in `outputs/`.

## Browser tests

With the server running, use Node.js 24 and run these commands from the root.

```sh
npm ci --prefix work
work/node_modules/.bin/playwright install chromium --only-shell
node work/test.cjs
node work/phone.cjs
```

## Installable preview

Visit https://afroshopde.vercel.app/ and tap **Installieren**. The installed app opens the storefront directly. The demo catalog is available offline after the first successful service worker install.

Run `node work/pwa.cjs` with the local server running. This checks Chromium installability, offline loading and a simulated standalone launch. Increment the cache version in outputs/sw.js for new releases with changed assets. For the short domain, stage the responsive storefront via `sh work/stage-short.sh` before deploying work/afroshopde.
