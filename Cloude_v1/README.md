# Etzold GmbH – Landing Page

Modern, business-oriented landing page for **Etzold GmbH** – industrial metal fabrication, custom metal structures and manufacturing services.

## Features

- **4 language versions**: Deutsch (DE, primary), English (EN), Русский (RU), 中文 (ZH-CN)
  - Language switcher in the header (DE | EN | RU | 中文)
  - Persisted in `localStorage`, overridable via `?lang=xx`
  - Full SEO `<title>` / meta description per language
- **Design**: light background with green gradient, glass cards, black & orange accents, business / industrial aesthetic
- **Animations**: scroll reveal (staggered), parallax on hero elements, hover animations, smooth scrolling
- **Sections**: Hero, Services, Client Challenges, Process, Projects, History, Advantages, Special Offer, CTA, Contact Form
- **Contact form**: validates required fields and e-mail format; uses a pre-filled e-mail draft until a form backend is configured
- **SEO-ready**: semantic markup, per-language titles and descriptions

## Structure

```
/
├── index.html   # Landing page markup (data-i18n driven)
├── styles.css   # All styles (design tokens, components, animations, responsive)
├── impressum.html
├── datenschutz.html
├── fonts/       # Self-hosted Inter and Oswald fonts with OFL licenses
├── js/
│   ├── i18n.js  # Translations DE / EN / RU / ZH-CN + language logic
│   └── main.js  # Header, nav, reveals, parallax, counters, form handling
└── README.md
```

## Form / e-mail configuration

The inquiry form submits to a backend endpoint:

1. Open your form provider (e.g. [Formspree](https://formspree.io)) and create a form.
2. Set the notification recipient to the Etzold GmbH inquiry address, e.g. `info@etzold-gmbh.de`.
3. Copy the form endpoint into `js/main.js`:

```js
const CONFIG = {
  formEndpoint: "https://formspree.io/f/YOUR_FORM_ID",
  recipientEmail: "info@etzold-gmbh.de",
  fallbackMailto: "mailto:info@etzold-gmbh.de"
};
```

If the endpoint is not configured yet, the form opens a pre-filled `mailto:` draft. The visitor must send it from their own email app and attach any drawings there; the website does not upload files.

## Run locally

```bash
# Option 1: simple static server
python3 -m http.server 8080

# Option 2: node
npx serve .
```

Then open <http://localhost:8080>.

## Notes

- Special offer: **15 % discount on installation costs** when the order is placed until **25.12.2026** (subject to confirmation by Etzold GmbH).
- All copy is managed centrally in `js/i18n.js` and applied to the DOM via `data-i18n` attributes.
