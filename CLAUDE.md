# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Static marketing website (landing page) for the ordering platform. It is a separate repository from the Laravel backend and Nuxt frontend, and it does **not** call their API: the "interactive demo" is a hand-built mock with made-up data. No build step, no dependencies, no tests, no linter.

## Run locally

```bash
python3 -m http.server 4000   # then open http://localhost:4000
```

Verify changes in the browser (both languages, and the interactive demo), since there are no automated tests.

## Architecture

Plain HTML/CSS/vanilla JS. Scripts load in this order at the end of `index.html`, and the order matters:

1. `js/i18n.js` – defines `window.BRAND` (product name, currently a placeholder) and `window.I18N = { sr: {...}, en: {...} }`. Serbian Latin is the default. Every key must exist in both languages. Strings may contain `{brand}` and other `{var}` placeholders.
2. `js/demo.js` – IIFE exposing `window.Demo`. A mock storefront (phone) and business admin (laptop) that share one in-memory `state` (cart, orders, sold-out items, theme, admin view). Views are rendered as HTML strings into registered mounts (`Demo.mount(el, 'store' | 'admin', opts)`); `render()` re-renders every mount and dispatches a `demo:change` event with progress. Interaction uses event delegation on `data-act` / `data-v` attributes handled in `onClick`. Escape user-visible dynamic values with `esc`; localized data values are `{ sr, en }` objects read via `tx()`.
3. `js/site.js` – IIFE that defines `window.SITE_LANG` (localStorage `site_lang` → browser language → `sr`) and the global `window.t(key, vars)`, then wires everything: `applyLang()` fills `[data-i18n]` (textContent), `[data-i18n-html]` (innerHTML), `[data-brand]`, and re-renders the calculator, demo, business-type showcase and hero ticker. Also contains the savings calculator, demo tabs/steps, scroll reveal, FAQ filter and the demo request form.

Note: `demo.js` calls `window.t`, which is defined later in `site.js`; this works because demo rendering only happens after `site.js` runs.

`css/site.css` holds all styles.

## Conventions

- All visible text goes through i18n keys in `js/i18n.js` (both `sr` and `en`); `index.html` elements are empty with `data-i18n*` attributes.
- Demo data is fictional only (e.g. "Picerija Vezuv"); nothing is sent anywhere.
- Copy targets non-technical restaurant/bakery/café owners: plain language, no technical terms.

## Pre-launch placeholders

- Final product name: `window.BRAND` in `js/i18n.js`, plus the logo letter (`logo-mark`) and favicon in `index.html`.
- Demo request form: `FORM_ENDPOINT` in `js/site.js` (empty = only shows the thank-you message).
- Calculator subscription price: `SUBSCRIPTION` in `js/site.js`.
