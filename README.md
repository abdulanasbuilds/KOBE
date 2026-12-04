# Kobe Boujee — brand site

A static, multi-page website for Kobe Boujee: Ghanaian storyteller, host and cultural commentator. It is built to turn attention into enquiries, collaborations and media opportunities without inventing facts, logos, quotes or numbers.

## Pages

- `/` — homepage: positioning, selected stories, recognition and enquiry
- `/about/` — biography, method, name story and working timeline
- `/stories/` — filterable story index with sourced view figures
- `/watch/` — video archive
- `/press/` — selected broadcast, radio, digital and institutional appearances
- `/collaborations/` — services, process, proof and project enquiry form
- `/media-kit/` — audience numbers, copy-ready bios, approved images, PDF and media enquiry
- `/404.html` — not-found page

No framework, build step, database or server code is required. Every page is plain HTML, CSS and JavaScript.

## Design direction

The layout follows the supplied reference, `https://tayoaina.com/`: a rounded near-black hero, cream paper, editorial serif display type, gold and rust accents, a small uppercase label system, portrait-led art direction and generous white space. Kobe's own photographs, words, figures and record replace the reference's content.

The typefaces are Bodoni Moda (display) and Archivo (body), both self-hosted under the SIL Open Font License. The supplied wordmark is used in the header; it is not redrawn.

The reference was used for layout, hierarchy and interaction patterns only. None of its photographs, logos, testimonial quotes, copy, analytics IDs or source code are included. The gold scribble marks are original generated assets in `assets/images/scribble-*.svg`.

## Preview locally

From this folder:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. Do not open the HTML files with `file://`: the site uses root-relative paths such as `/css/...` and `/assets/...`.

## Editing content

- `data/stories.json` drives the homepage work preview, stories index and watch archive. Keep the source, view counts and dates accurate; link each item to a real video or channel search, never a made-up video ID.
- `data/press.json` drives the homepage recognition cards and the press index. A listing must describe a real public appearance or award and must not imply payment, endorsement or partnership.
- `data/site.json` holds the public email, location and timezone.
- Page-specific copy, metadata and JSON-LD are generated into each `index.html`.
- If audience figures change, update every visible figure and its source/date together. Current figures are lifetime totals recorded by vidIQ on 3 December 2026, plus a median sample of 48 uploads from 26 September to 24 November 2026.
- Do not add testimonials, partner logos, WhatsApp numbers, domain names, press logos, rates or high-resolution claims unless they are real and approved.

### Contact

The public email is `kobeyark@gmail.com`. The quick form and the full enquiry form validate in the browser, then open the visitor's own mail app with a prefilled message. Nothing is stored or sent by the website.

To change the address, update `data/site.json`, the `data-email` values on the forms, and the static `mailto:` links in the generated HTML.

There is no WhatsApp link because no number has been verified for publication. Do not add one without confirmation.

### Analytics

Tracking is off by default. To enable Plausible, set:

```json
"analytics": { "provider": "plausible", "domain": "your-real-domain.example" }
```

Use the real domain configured in Plausible. No tracking script loads while the provider or domain is blank.

## Media kit PDF

The downloadable PDF is `downloads/kobe-boujee-media-kit.pdf`. It is the print edition of the media kit. If bios, figures or contact details change, regenerate it after updating `/media-kit/`.

The page is the source of truth: open it in Chrome, print to A4 with background graphics and no browser headers/footers, and check that no text is clipped.

## Deployment and SEO

- Serve over HTTPS and upload only the site files and folders. Exclude `_dev/`, `_shots/`, `_ref/`, `_ref-*.mjs`, `yes-theory-rebuild/`, `.hallmark/` and other local audit folders.
- Configure the host to use `404.html` for not-found responses.
- The site deliberately omits a canonical URL, `og:url`, a sitemap and a production domain because no domain has been supplied. Once the real domain is connected, add absolute URLs for `og:image` and `twitter:image` on every page, add `og:url` and `rel="canonical"`, and generate `sitemap.xml`. Do not guess a domain.
- If deploying to a GitHub Pages project path rather than a domain root, update the root-relative URLs or add a build-time base path first. The site is written for a domain root.
- Verify the professional email address before publishing; the current address is the supplied public contact.

## Assets and licences

- Photography is supplied by Kobe Boujee for this site. Credit Kobe Boujee; do not crop the face, overlay text or alter the images without permission.
- Typefaces are self-hosted. Licence texts are in `assets/fonts/LICENSE-*.txt`.
- The site does not use stock photography, third-party icon libraries or external JavaScript libraries.
- `yes-theory-rebuild/`, `_ref/` and any reference captures are local research material only. They are not part of the deliverable and must not be published.

## Verification notes

The final build was rendered in Chrome at 320, 390, 768, 1024 and 1440 pixels. No page had horizontal overflow. All internal links, image sources and the media-kit download returned 200, and the browser console was clear. The mobile menu (open, Escape close, focus moved to the close button), story filters, copy buttons and invalid-form states were exercised. The forms validate in the browser and hand off to the visitor's mail app; no message is sent by the site.

The eight HTML pages share the same header, footer, menu, contact and metadata components.

These checks cover the current content and configuration. Re-run them after adding pages, figures or embeds.