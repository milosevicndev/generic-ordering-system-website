# Marketing website

Static landing page for the ordering platform with an interactive, hand-built demo of the storefront and admin.
No build step, no dependencies.

## Run locally

```bash
python3 -m http.server 4000   # then open http://localhost:4000
```

## Structure

- `index.html` – page sections (hero, savings calculator, interactive demo, business types, a day, features, comparison, getting started, FAQ, demo request form).
- `css/site.css` – all styles.
- `js/i18n.js` – product name (`window.BRAND`) and all texts in Serbian (`sr`, default) and English (`en`). Add every key to both.
- `js/demo.js` – the mock app: storefront (phone) and admin (laptop) sharing one in-memory state. Made-up data only, nothing is sent.
- `js/site.js` – language switch, calculator, demo tabs, scroll reveal, FAQ filter, demo request form.

## To do before going live

- Final product name: change `window.BRAND` in `js/i18n.js` and the logo letter in `index.html`.
- Demo request form: set `FORM_ENDPOINT` in `js/site.js` (it currently only shows the thank-you message).
- Subscription price used by the calculator: `SUBSCRIPTION` in `js/site.js`.
