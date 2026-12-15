# Afro Shop

A German-language demo for exploring African shops in Berlin. The storefront uses sample inventory and saves the basket, favorites and demo orders in browser storage. No payments or orders are sent.

## Preview

From the repository root, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory outputs`.

- [Phone simulator](http://127.0.0.1:4173/mobile.html)
- [Responsive storefront](http://127.0.0.1:4173/)

The app needs no build step. All runtime assets are in `outputs/`.

## Browser tests

With the server running, use Node.js 24 and run these commands from the root.

```sh
npm ci --prefix work
work/node_modules/.bin/playwright install chromium --only-shell
node work/test.cjs
node work/phone.cjs
```
