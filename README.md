# BHM@40 — Founding Partners website

Static site (HTML, CSS, vanilla JS). Open `index.html` or upload the folder to any web host.

## Structure
- `index.html` — all 14 deck pages + News & Updates + Promo Film
- `css/styles.css`, `js/main.js`
- `` images and logo, `bhm40-promo.mp4` (+ poster), `` press announcement PDF

## Common edits
- **News:** edit the `#news` section in `index.html` (headline strip `.flash` at top, press poster, `.update` cards). Add a new `<article class="update">` for each new item.
- **Video:** replace `bhm40-promo.mp4` (and `bhm40-promo-poster.jpg`).
- **Contact email:** search for `info@ukbhm.org`.
- Fonts (Cormorant Garamond, Inter) load from Google Fonts; a serif/sans fallback is used offline.

## Adding the press announcement highlight video
Upload your file as `press-announcement-highlights.mp4` (optional poster image:
`press-announcement-highlights-poster.jpg`). The "Video coming soon" placeholder in
News & Updates (`#press-video`) switches to the player automatically. For YouTube/Vimeo, replace the
`<video>` block inside `.pv__frame` with their embed `<iframe>`.

## Skin layer
`.skin` in `index.html` + "SKIN LAYER" at the end of `css/styles.css`. Strength: `opacity` on `.skin__a` (.105) and `.skin__b` (.06).
Texture: `skin-texture.webp`. Set `.skin { display:none }` to turn it off.

## Live stream (Opening Ceremony, 1 December 2026)
The Opening Ceremony card in the Programme opens a countdown. From the start of 1 December 2026 (UK time) it switches to the YouTube live stream inside the site.
Open `index.html`, find `<dialog id="liveDialog"` and fill ONE of:
- `data-youtube-video="VIDEO_ID"` (the part after `watch?v=` in the live stream's YouTube link), or
- `data-youtube-channel="UCxxxxxxxx"` (your channel ID - always shows the channel's current live stream).
Preview without waiting: add `?live=1` to the page address (`?live=0` forces the countdown).

## Campaign Dinner (priority news)
`#dinner` in `index.html` plus the red "Priority" strip under the hero. Countdown target: `data-countdown="2026-12-01T19:00:00Z"`.

## Appeal + QR code
Document: `BHM40-Policy-Appeal.pdf`. The QR code is generated in the visitor's browser from the live web address of that PDF,
so it always points to wherever the site is hosted (it must be viewed on the real website, not from a local file, to be scannable by phones).
"Download QR code" saves a print-ready PNG. To force a specific address, add `data-url="https://yourdomain/./BHM40-Policy-Appeal.pdf"` to `#appealQR`.

## Pictures
Dawn Butler's photo is read from `p-butler.jpeg` - replace that file with your new picture (same name).
