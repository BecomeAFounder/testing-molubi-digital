# Molubi Digital

## Test it on GitHub (about 5 minutes)
1. Create a new GitHub repository and upload everything in this folder (or `git init`, commit, `git push` to `main`).
2. In the repo go to **Settings > Pages > Build and deployment > Source: GitHub Actions**. The included workflow publishes the site.
3. Open the **Actions** tab, wait for "Deploy site to GitHub Pages" to finish, then visit `https://YOUR-USERNAME.github.io/YOUR-REPO/`.
Without any configuration the site runs in demo mode: templates, editor, pricing, a simulated checkout and a demo order dashboard all work, but no real payment is taken and there is no customer sign-in.

## Going live (real payments and accounts)
1. Create a Supabase project and run `backend/supabase/schema.sql`. Make yourself an admin (`update profiles set role='admin' ...`).
2. Deploy the Worker in `backend/` with Cloudflare (`wrangler deploy`) and set its secrets (listed in `backend/wrangler.toml`). Start with `PAYFAST_MODE="sandbox"`.
3. Put `SUPABASE_URL`, `SUPABASE_ANON_KEY` (public key only) and `API_URL` in `js/config.js`. Sign-in and live checkout switch on automatically.
4. Test the full flow in PayFast sandbox, then switch to live. See `docs/BACKEND_SPEC.md` and its go-live checklist.

---

# Frontend notes
HTML5, CSS3 and vanilla JavaScript only. No build step, no dependencies.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Structure
- `index.html` homepage (template gallery, filters, editor demo). `preview.html?t=<id>` full template preview. `editor.html?t=<id>` visual editor.
- `js/data.js` template definitions and constants. `js/render.js` validator (`clean`), project builder and safe renderer. `js/editor.js`, `js/home.js` page logic.
- `css/site.css` (platform), `css/tpl.css` (customer websites), `css/editor.css`. `assets/logo/` official logo files.

## Template IDs
fashion-retail, food-bakery-catering, furniture-home-building, beauty-hair-wellness, construction-home-energy, automotive-services, tourism-accommodation, cleaning-pest-control, agriculture-fresh-produce

## Content model
`{projectId, templateId, business{name,description,email,phone,whatsapp,address,hours,instagram,facebook,announce}, branding{logo,primaryColor,secondaryColor,backgroundColor,fontFamily}, layout{hero,cards,radius}, sections[{id,type,visible,nav,content{title,text,eyebrow,cta,img,items[{name,desc,price,img}]}}]}`
Section types: hero, cards, about, steps, gallery, testimonials, contact. Products and services live in `cards` items. The manual editor and a future AI editor must both change this one object; everything passes through `clean()` before rendering.

## Security boundaries
No innerHTML, eval or customer HTML. Text is rendered with textContent; URLs must be https/mailto/tel/#; images must be PNG/JPEG/WebP data URIs (max 1.5 MB) or local `assets/` paths. localStorage is demo storage only, not secure storage. The server must re-validate everything later.

## Checkout and orders (demo)
`checkout.html` and `admin.html` simulate the full order flow in the browser (placeholder prices in `js/config.js`, simulated payment and emails, no login). The real implementation is in `backend/` (Supabase schema, Cloudflare Worker with PayFast signing and ITN verification, tests: `node --test backend/tests/payfast.test.mjs`). See `docs/BACKEND_SPEC.md`. Not yet run against live PayFast.

## Not built yet (nothing is faked)
Customer accounts, a deployed database, cloud media storage, live PayFast payments, email delivery, AI editing, domain connection, publishing. Enquiry forms do not send. Templates use generated placeholder artwork (no photos shipped); upload real images in the editor or add licensed files to `assets/`.

## Next backend steps
Supabase auth and Postgres (store the project JSON per user), storage for images, Cloudflare Workers for publishing and server-side validation, Paystack plan entitlements, then the AI editing endpoint that returns JSON patches against the same schema.
