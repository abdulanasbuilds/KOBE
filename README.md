# Kobe Boujee — brand site

A static, multi-page website for Kobe Boujee: Ghanaian digital storyteller, cultural commentator and creator-entrepreneur. The site is built to establish credibility and turn attention into enquiries, collaborations and media opportunities.

## Pages

- `/` — homepage: positioning, selected work, recognition, social links, enquiry CTA
- `/about/` — biography, facts, method, name story and working timeline
- `/stories/` — filterable index of recent uploads, with sourced view figures
- `/watch/` — YouTube channel introduction and recent uploads
- `/press/` — selected press, broadcast, radio and institutional appearances
- `/collaborations/` — collaboration offer, Dakar 2026 case study and process
- `/media-kit/` — audience numbers, copy-ready bios, approved images, PDF and contact
- `404.html` — not-found page

No framework, build step, database or server code is required. Every page is plain HTML, CSS and JavaScript.

## Design direction

The site follows a Bone and moss editorial system: bone paper, near-black green ink, Bodoni Moda display type, Archivo body type, portrait-led layouts, hairline rules and quiet interaction. The homepage is a poster first and an index second; the other pages carry the same archive logic.

Hallmark and Unslop were used as authoring checks, not runtime dependencies. `.hallmark/log.json` records the build so later edits can be checked against the same shape. The copy was audited for generic agency phrasing, unsupported claims and filler.

## Preview locally

From this folder:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. Do not open the HTML files with `file://`: the site uses root-relative paths such as `/css/...` and `/assets/...`.

## Editing content

- `data/stories.json` drives the homepage work preview and the stories index. Keep the `source`, `updated`, view counts and dates accurate; link each item to a real video or channel search, never a made-up video ID.
- `data/press.json` drives the homepage press preview and the press page. A listing should describe a real public appearance or award and must not imply payment, endorsement or partnership.
- `data/site.json` holds the public email, location, timezone and optional integrations.
- Page-specific copy, SEO metadata, JSON-LD and the three media-kit biographies live in each page's `index.html`.
- If audience numbers change, update every visible figure and its source/date together. The current figures are lifetime totals recorded by vidIQ on 3 December 2026, plus a median sample of 48 uploads from 26 September to 24 November 2026.
- Do not add testimonials, partner logos, WhatsApp numbers, domain names, press logos or rates unless they are real and approved.

### Contact email

The public email is currently `kobeyark@gmail.com`. If it changes, update `data/site.json`, the static `mailto:` links in the HTML, and the form's `data-email` value on the media-kit page.

The enquiry form does not submit to a server. It validates the fields and composes an email in the visitor's mail app, with a visible fallback link. Nothing is stored or sent by the website. This keeps the site static and avoids collecting personal data.

### WhatsApp (optional)

Leave `whatsapp` empty in `data/site.json` to hide WhatsApp completely. If a number is approved for publication, enter it in international format (digits only, including country code). The link is only rendered when a number exists. Do not add an unverified number.

### Analytics (optional)

Tracking is off by default. To enable Plausible, set:

```json
"analytics": { "provider": "plausible", "domain": "your-real-domain.example" }
```

Use the real domain that is configured in Plausible. No tracking script is loaded while the provider or domain is blank.

## Media kit PDF

The downloadable PDF is `downloads/kobe-boujee-media-kit.pdf`. It is a print edition of `/media-kit/` and currently runs to four A4 pages: cover and contact, numbers, biographies, approved images.

After changing bios, numbers or contact details, regenerate it:

1. Start the local server above.
2. Open `http://127.0.0.1:8765/media-kit/` in Chrome.
3. Print (Ctrl+P), choose **Save as PDF**, paper size **A4**, margins **None**, and enable **Background graphics**. The print stylesheet supplies its own page margins.
4. Turn off browser headers and footers.
5. Save over `downloads/kobe-boujee-media-kit.pdf` and check that it is still four pages, with no clipped text.

The print stylesheet hides the site navigation, the enquiry form and the duplicate contact section, removes decorative backgrounds, and lays out a white, print-friendly document. The cover carries the media-relations email and location so the PDF remains usable without the form.

## Deployment and SEO

- Serve over HTTPS and upload only the site files and folders. Exclude `yes-theory-rebuild/` (a local reference mirror, not part of this site), and any local audit, screenshot or note folders such as `_dev/`, `_shots/`, `_lintsite/` and `.hallmark/`.
- Configure the host to use `404.html` for not-found responses.
- The site deliberately omits a canonical URL, `og:url`, a sitemap and a production domain because no domain has been supplied. Once the real domain is connected, add absolute URLs for `og:image` and `twitter:image` on every page, add `og:url` and `rel="canonical"`, and generate `sitemap.xml`. Do not guess a domain.
- Verify the professional email address before publishing; the current address is the supplied public contact.
- Re-test social previews after adding absolute Open Graph URLs.

## Assets and licences

- Photography is supplied by Kobe Boujee for this site. Editorial use should credit Kobe Boujee; do not crop the face, overlay text or alter the images without permission. The media kit lists the approved images and dimensions.
- Typefaces are self-hosted: Bodoni Moda (display) and Archivo (body). Both are licensed under the SIL Open Font License 1.1; the licence texts are in `assets/fonts/LICENSE-*.txt`.
- The site does not use stock photography, third-party icon libraries or external JavaScript libraries.
- `yes-theory-rebuild/` is reference material only. Do not copy its content or treat it as part of this deliverable.

## Verification notes

Tested in Chrome at 320, 390, 768, 1024, 1280 and 1440 pixels: no horizontal overflow at any width. At 390, 768, 1024 and 1440 every visible image loaded after scrolling and the pages produced no console errors. Keyboard menu, filters, copy buttons and the mailto composer were exercised. WCAG A/AA checks with axe returned zero violations at 390 and 1440 pixels. Internal links and assets all returned 200. With JavaScript off, the mobile menu is replaced by a visible fallback navigation, the stories index shows every story, and the media-kit form is disabled with a direct email alternative.

Hallmark sloplint on all eight pages returned 0 FAIL and 0 REFLEX at 1440 and 375 render sizes. Remaining warnings are advisory: copy length on the biography and media-kit reference pages, hero sentence length, the deliberately short 404, and a file-preview font fallback that does not occur over HTTP. The biography and media-kit lengths are accepted because those pages are reference pages, not campaign landings.

These checks cover the current content and configuration; re-run them after adding new pages, metrics or embeds.
