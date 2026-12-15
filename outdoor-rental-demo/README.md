# OUTDOOR RENTAL — Demo Site

A complete, framework-free, build-free static web app for a fictional outdoor
gear rental store. Built with **vanilla JavaScript (ES6+), HTML5, and CSS3**.
No frameworks. No npm. No backend database. All state lives in `localStorage`.

The UI follows the **Mercury** color/typography/spacing token system and uses
**Legora** as the structural/editorial reference (clean section hierarchy,
structured panels, restrained ornamentation, no decorative clutter). A small
**Three.js** (CDN-loaded) scene renders an interactive contour-line terrain in
the hero.

---

## File structure

```
.
├── .nojekyll            # Disables Jekyll processing on GitHub Pages
├── vercel.json          # Static hosting config for Vercel
├── netlify.toml         # Static hosting config for Netlify
├── index.html           # Public landing page
├── login.html           # Admin sign-in page (split-panel layout)
├── admin.html           # Admin dashboard (sidebar layout; redirects to login.html if not authed)
├── css/
│   └── style.css        # field-guide design system + all layout/components
├── js/
│   ├── storage.js       # localStorage wrapper + seed data + CRUD + auth
│   ├── three-scene.js   # Interactive Three.js terrain wireframe
│   ├── app.js           # Landing page logic (gear, blog, cart, drawers)
│   ├── login.js         # Login page logic (form submit → redirect to admin.html)
│   └── admin.js         # Admin dashboard CRUD logic + auth redirect
└── README.md
```

All asset paths are **relative** (`./css/...`, `./js/...`), so the site runs
unchanged under any sub-path, including GitHub Pages project URLs.

### Auth flow

1. Public visitors land on `index.html`. The "Admin Portal" link goes to
   `./login.html`.
2. `login.html` shows the split-panel sign-in. On success it sets a demo
   session in `localStorage` and redirects to `./admin.html`. If the visitor
   is already authed, `login.html` auto-redirects to `./admin.html`.
3. `admin.html` checks the demo session on load. If missing/expired, it
   redirects to `./login.html`. The sidebar "Logout" and footer "Logout"
   links clear the session and redirect back to `./login.html`.

---

## Features

### Public landing page (`index.html`)
- Sticky nav with brand, section links, admin portal, and booking-drawer button.
- Hero with bold display headline, dual CTAs, and a live Three.js 3D
  topographic wireframe that reacts to pointer movement.
- About section: inspection standards, trail readiness, flexible durations,
  pickup/return workflow — in structured editorial panels.
- Gear showcase:
  - Search, category filter, and sort (name, rate, stock).
  - Each card shows name, category, daily rate, deposit, stock badge, specs.
  - "Rent / Add to Booking" opens a drawer with date pickers + quantity and a
    live rental total estimator (weekly discount kicks in at 4+ days).
- Microblog / Latest Updates: trail reports, gear care guides, seasonal
  checklists, store news — loaded from `localStorage` with a modal reader.
- Footer with store info, hours, rental terms summary, link to `admin.html`,
  and a "Reset demo data" shortcut.

### Admin dashboard (`admin.html`)
- **Demo login gate** (pre-filled credentials).
- **Full CRUD** for both Products and Microblog Posts via modals + tables.
- Search/filter on both lists.
- Confirm-delete modal for safety.
- "Restore demo data" button.
- Logout button + 8-hour demo session.

---

## Update log (v2)

- Admin: full-width layout, overview stat strip, product photo thumbnails, aligned numeric columns, low-stock highlight.
- Landing: renter reviews section (sample content) and an illustrated minimap ("Find the shop"). The map is an SVG drawing, not a real map.
- Images: product photos now come from Unsplash (free under the Unsplash License). A few items share a photo; replace any of them in Admin > Edit product > image URL.
- Login: new animated trail scene (parallax ridges, self-drawing trail, climbing marker, synced elevation readout).
- Seed data key bumped to `or_products_v2` so existing browsers pick up the new images.

## Demo credentials

> **Username:** `admin`
> **Password:** `demo1234`

These are pre-filled in the login form for convenience.

---

## ⚠ SECURITY DISCLAIMER — READ BEFORE DEPLOYING

The login on `admin.html` is **for demonstration purposes only**.

- Credentials are stored in plain text inside `js/storage.js`.
- "Authentication" sets a flag in `localStorage` (`or_auth_v1`). Anyone with
  access to the browser can read or set this flag.
- There is **no server, no token, no rate-limiting, no hashing, no HTTPS
  enforcement**.
- The admin dashboard can modify any data in `localStorage` — which is local
  to whichever browser is viewing the page. Changes are **not** synchronized
  to any backend and are **not** visible to other visitors.

**Do not deploy this as a real authentication system.** For any production
use, replace the demo gate with a proper server-side auth provider, HTTPS,
session tokens, and an actual backend with persisted data.

---

## Running locally

No build step. Either:

1. Open `index.html` directly in a modern browser, **or**
2. Serve the folder with any static server, e.g.:

   ```bash
   # Python 3
   python3 -m http.server 8000
   # then visit http://localhost:8000/

   # or Node http-server
   npx http-server -p 8000
   ```

Three.js is loaded from the jsDelivr CDN, so an internet connection is
required for the hero 3D scene to render. The rest of the site works
offline.

---

## Deploying to GitHub Pages

This repo is configured for GitHub Pages out of the box — `.nojekyll` is
included so GitHub serves the files directly without Jekyll processing, and
all paths are relative so it works under project URLs
(`https://<username>.github.io/<repo>/`).

### Step-by-step

1. **Push the project to a GitHub repository.**
   ```bash
   git init
   git add .
   git commit -m "OUTDOOR RENTAL demo site"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

2. **Open the repository on GitHub.**

3. Go to **Settings → Pages** (left sidebar).

4. Under **Build and deployment → Source**, choose
   **Deploy from a branch**.

5. Under **Branch**:
   - Select `main` (or `master` if that's your default).
   - Folder: `/ (root)`.
   - Click **Save**.

6. Wait 30–60 seconds. Refresh the Pages settings page — GitHub will show
   the live URL, e.g.:
   ```
   https://<username>.github.io/<repo>/
   ```

7. Visit the URL. The landing page loads at `/`; the admin dashboard is at
   `/admin.html`.

### Notes
- The Three.js CDN script requires internet access from the visitor's
  browser. If you need a fully self-contained deployment, download
  `three.min.js` locally and update the `<script src>` in `index.html`.
- Subsequent pushes to the selected branch automatically re-deploy.

---

## Deploying to Vercel

1. Push the repo to GitHub (above).
2. Go to <https://vercel.com/new> and import the repo.
3. Framework preset: **Other**. Build command: leave blank. Output directory:
   `.` (root).
4. Click **Deploy.** `vercel.json` is picked up automatically.

---

## Deploying to Netlify

1. Push the repo to GitHub (above).
2. Go to <https://app.netlify.com/start> and import the repo.
3. Build command: leave blank. Publish directory: `.` (root).
4. Click **Deploy site.** `netlify.toml` is picked up automatically.

---

## Resetting demo data

- On the **landing page footer**, click **Reset demo data** to restore the
  seed inventory and posts (and clear the booking).
- On the **admin dashboard**, click **Restore demo data** in the top bar.

Both call the same `Store.resetToSeed()` helper.

---

## Tech notes

- **Three.js r0.158** loaded from
  `https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js`.
  Falls back gracefully (the canvas is hidden) if the CDN is unreachable.
- **localStorage keys** are namespaced `or_*_v1` so they can coexist with
  other demos in the same browser.
- All interactive controls meet a 44×44 px minimum touch target and have
  visible focus states (2 px outline, 2 px offset).
- Respects `prefers-reduced-motion`.

---

## License

Demo project. Use it, fork it, learn from it. No warranty.
