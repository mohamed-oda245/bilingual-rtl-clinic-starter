# Bilingual RTL clinic website starter

[![tests](https://github.com/mohamed-oda245/bilingual-rtl-clinic-starter/actions/workflows/tests.yml/badge.svg)](https://github.com/mohamed-oda245/bilingual-rtl-clinic-starter/actions/workflows/tests.yml)

A one-page clinic site that switches between English (left to right) and Arabic (right to left). Plain HTML, CSS and JavaScript. No framework, no build step, no network calls.

**Live demo:** https://mohamed-oda245.github.io/bilingual-rtl-clinic-starter/demo/

Built by [the5vs](https://mohamed-oda245.github.io/the5vs-work/) as a starting point for a small clinic website.

## What is invented

Everything on the page. "Nile Smile Dental", the services, the prices, the opening hours, the address and the phone number are made up. The page says so in a banner and in the footer, in both languages. Replace all of it before real use. No clinic has used this template.

## What it does

- Starts in English. The button in the header switches to Arabic and back. The page sets `lang` and `dir` on `<html>`, so the browser mirrors the layout.
- Remembers the chosen language in this browser (localStorage key `rtlStarter.lang.v1`). It does not follow the visitor to another device.
- All text sits in one file, `demo/i18n.js`, with the same keys in both languages.
- CSS uses logical properties only (`margin-inline-start`, `border-inline-start`, `text-align: start`), so one stylesheet serves both directions.
- Prices are wrapped in `<bdi>` and the phone field is forced left to right, so digits do not reorder in Arabic text.
- The appointment form only shows the prepared request on the page, in the current language. It does not send anything and has no backend.

## What it does not do

- It does not book, send, store or email anything. A real clinic needs a backend or a booking tool.
- No map, no photos, no analytics, no cookie banner.
- The Arabic is written for a sample page and was not reviewed by a clinic. Have a native speaker read your final text.
- Only two languages. A third language needs a new block in `i18n.js` and a `dir` rule if it is right to left.
- Not tested in Safari or on real devices. Tested in headless Chrome at 390 px and 1280 px wide.

`.github/workflows/tests.yml` runs `check.js` on every push: 16 file checks, no dependencies. The suite was shown to fail before the badge went up: forcing `dir="ltr"` on the page so the Arabic side stops switching to right to left failed "page sets dir on <html> at start and the script flips it".

## Tests

```
node test/check.js        # 16 file checks, no dependencies
node test/browser.mjs http://localhost:8000/   # real-browser checks, needs puppeteer-core and Chrome
```

`check.js` verifies that both languages have the same keys, that every key used in the page exists, that Arabic strings contain Arabic and English ones do not, that the CSS has no `left` or `right`, that no external URL appears, that the form never sends, and that both languages say the clinic is not real.

`browser.mjs` loads the page at 390 and 1280 px, switches language, and checks `lang` and `dir`, no horizontal scrolling in either direction, that the header mirrors (brand at the left edge in English, right edge in Arabic), that Arabic survives a reload, that the form shows its prepared (not sent) result, and that switching language clears an old result. Last run: all pass.

Serve the `demo` folder with any static server, for example `cd demo && python3 -m http.server 8000`.
