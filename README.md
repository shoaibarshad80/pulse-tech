# PulseTech — Smart Tech, Smarter Living

![Language](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![Platform](https://img.shields.io/badge/platform-Web-24292F?logo=project&logoColor=white) ![Stars](https://img.shields.io/github/stars/shoaibarshad80/pulse-tech?style=social) ![Last%20Commit](https://img.shields.io/github/last-commit/shoaibarshad80/pulse-tech/main?label=last%20commit)

> Premium mobile accessories & smart wearables e-commerce storefront (static site).

PulseTech is a Pakistan-based tech accessories storefront selling smartwatches, headphones/earbuds, power banks, chargers, phone cases, cables, computer accessories, and VR/gaming gear. This repository contains the complete front-end — pure HTML, CSS, and vanilla JavaScript — with no build step required.

---

## Live Preview

The site is currently deployed as a live preview:

```
https://preview-chat-97e47499-20fa-47cf-af4e-52114880e629.space-z.ai/
```

For permanent production hosting, deploy the repository root to **Netlify**, **Vercel**, or **Cloudflare Pages** — all three will serve the static files for free with no configuration required.

---

## Project Structure

```
pulsetech/
├── index.html              # Home page — hero, categories, new collection, deals
├── shop.html               # Full catalog with category filtering
├── deals.html             # Flash deals & promotional products
├── cart.html              # Shopping cart with checkout summary
├── wishlist.html          # Saved products
├── track-order.html       # Order tracking page
├── search.html            # Search results page
├── css/
│   └── style.css          # Full site stylesheet (~157 KB)
├── js/
│   ├── store.js           # Product catalog & shared store (~40 KB, 53+ products)
│   ├── script.js          # Shared UI logic: navbar, loader, animations (~26 KB)
│   ├── cart.js            # Cart logic & checkout flow
│   ├── wishlist.js        # Wishlist persistence (localStorage)
│   └── search.js          # Search filtering & URL params
└── Assets/
    ├── hero-bg-custom.png           # Hero background (1.9 MB)
    └── contact-bg-custom.png        # Contact section background (1.4 MB)
```

---

## Pages Overview

| Page | Purpose |
|------|---------|
| `index.html` | Hero, benefits strip, 8 category grid, new collection (15 products), deals section, brands, contact |
| `shop.html` | Full catalog with sidebar filters (category, price, brand) and sorting |
| `deals.html` | Promotional & flash sale products with countdown |
| `cart.html` | Cart with quantity controls, order summary, payment options |
| `wishlist.html` | Saved products with "move to cart" actions |
| `track-order.html` | Order status lookup |
| `search.html` | Search results with filtering |

---

## Features

- **53+ products** across 8 categories
- **Cart, wishlist & order tracking** — all powered by `localStorage` (no backend needed)
- **Responsive design** — mobile menu, breakpoints for tablet/desktop
- **SEO optimized** — Open Graph tags, Twitter cards, JSON-LD schema (`Organization` + `OnlineStore`)
- **Security headers** — CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- **Performance hints** — `preconnect`, `dns-prefetch`, `fetchpriority`, image preload
- **Page loader & scroll progress bar**
- **Marquee headline bar** (customizable from admin)
- **Smooth animations** — fade-in on scroll, hover effects, transitions
- **Currency**: PKR (Pakistani Rupee)
- **Payment options shown**: Cash on Delivery, Easypaisa, Mastercard, Visa, PayPal

---

## Tech Stack

- **HTML5** — semantic, accessible markup
- **CSS3** — custom properties, Flexbox & Grid, responsive design
- **Vanilla JavaScript (ES6+)** — no frameworks, no dependencies
- **Font Awesome 6.5** — icon library (CDN)
- **Google Fonts** — typography (CDN)
- **Unsplash images** — product & category imagery

No `package.json`, no build tools, no `npm install` — just open `index.html` in a browser.

---

## Running Locally

The simplest way:

```bash
git clone https://github.com/shabii804/pulse-tech.git
cd pulse-tech
open index.html        # macOS
# or
xdg-open index.html    # Linux
# or just double-click index.html in File Explorer (Windows)
```

For local development with a real HTTP server (recommended, since `fetch` calls need a server):

```bash
# Python 3
python3 -m http.server 8080

# or Node.js
npx serve .

# then visit
# http://localhost:8080
```

---

## Categories & Catalog

The store currently includes products in these 8 categories:

1. **Smart Watches** — fitness trackers, smartwatches
2. **Headphones & Earbuds** — wired/wireless, TWS
3. **Power Banks** — 5,000–30,000 mAh
4. **Phone Cases** — for major phone models
5. **Chargers** — wall, car, wireless
6. **Cables & Adapters** — USB-C, Lightning, Micro-USB
7. **Computer Accessories** — mouse, keyboard, hubs
8. **VR & Gaming** — headsets, controllers

Browse the full catalog at `shop.html` or open `js/store.js` to see the product data structure.

---

## Customization

- **Brand colors, fonts, spacing** — all defined as CSS custom properties at the top of `css/style.css`
- **Products** — edit the product array in `js/store.js`
- **Hero background** — replace `Assets/hero-bg-custom.png`
- **Contact background** — replace `Assets/contact-bg-custom.png`
- **Headline marquee** — controlled by the admin panel (see `js/script.js`)
- **Domain & SEO URLs** — update the `og:url`, `twitter:url`, and `canonical` tags in each HTML file's `<head>` (currently set to `https://pulsetech.pk/`)

---

## Business Info (Currently Configured)

| Field | Value |
|-------|-------|
| Brand | PulseTech |
| Country | Pakistan |
| Currency | PKR |
| Address | 123 Tech Plaza, Karachi |
| Phone | +92-300-1234567 |
| Email | support@pulsetech.pk |
| Free shipping | On orders over PKR 5,000 |
| Returns | 7-day return policy |
| Support | 24/7 |
| Social | Facebook, Instagram, TikTok |

> Update these in the JSON-LD schema in each HTML file's `<head>` and in the footer/contact sections.

---

## Browser Support

Tested in:
- Chrome 120+
- Firefox 120+
- Safari 17+
- Edge 120+

Uses modern CSS (Grid, custom properties, `gap`) and ES6+ JavaScript.

---

## Roadmap / Ideas for Next Iteration

- [ ] Convert to a full-stack Next.js + Prisma app with real backend
- [ ] Add user authentication & order history
- [ ] Real payment gateway integration (Stripe / local Pakistani gateways)
- [ ] Admin dashboard for managing products & orders
- [ ] Image optimization & WebP conversion
- [ ] Critical CSS inlining for faster first paint

---

## License

Proprietary — © PulseTech. All rights reserved.

---

## Author

**shabii804** — [github.com/shabii804](https://github.com/shabii804)

---

⭐ **Found this project useful? Give it a star — it really helps!**

Connect: [GitHub](https://github.com/shoaibarshad80) · [Portfolio](https://shoaibarshad-seven.vercel.app) · [LinkedIn](https://linkedin.com/in/shoaib-arshad-24200339b)
