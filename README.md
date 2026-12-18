# Kundan Tyre website

Plain HTML, CSS and JavaScript. No build step. Open index.html to view it.

## Photos
See PHOTOS.txt. Put files in images/ with the listed names; the site picks them up.

### Gallery
Drop any photos, with any file names, into images/gallery/. The Gallery page shows all of them, with no categories.
Run `python3 make-gallery.py` once after adding photos (Cloudflare does this for you if you use the build command below).
Without that step the page still finds files named 1.jpg, 2.jpg, 3.jpg and so on.

### Tyre pages
Click-through text for each Continental tyre and each service is in js/details.js. Tyre photos: images/products/<slug>.jpg and <slug>-tread.jpg.

## Publish on Cloudflare Pages
1. Upload this folder's contents to a GitHub repository.
2. Cloudflare dashboard > Workers & Pages > create a Pages project from the repository.
3. Build command: python3 make-gallery.py   Output directory: / (root). (This lists every photo in images/gallery/ for the Gallery page on each deploy.)
4. If kundantyranchi.pages.dev is not available, search-and-replace that address in the .html files, robots.txt and sitemap.xml.

## Admin dashboard and database (Supabase)
1. Create a Supabase project. In the SQL editor run supabase/schema.sql, then supabase/seed.sql.
2. Authentication: turn OFF new sign-ups, then add your own user.
3. Run the last line of schema.sql with your email to make that user an admin.
4. Put the project URL and anon key in js/config.js. Never the service_role key.
5. Open /admin/ on the live site.
Note: if every row in a table is hidden, the site falls back to the built-in data.
The menu, page text, map embeds and phone numbers are in the HTML, not in the admin.

## Enquiry forms
Create a free key at web3forms.com and put it in js/config.js. Without it (and without Supabase)
the form hands the message to WhatsApp for the customer to send.

## Before going live
- [ ] Confirm business hours and which number belongs to which branch
- [ ] Check the tyre data (supabase/seed.sql or js/fitments.js) against placards and Continental's catalogue
- [ ] Add photos
- [ ] Set up web3forms and test a form
- [ ] Test calls, WhatsApp and both maps on a phone
- [ ] Add the site to Google Search Console and submit sitemap.xml

## Premium redesign (v2)
- `css/v2.css` is a layer on top of `css/style.css` (graphite, white and Continental yellow; light and dark themes).
- `js/v2.js`: theme toggle (remembered), homepage finder, logo showcase, tabs, timeline, product filters.
- `js/guide.js`: all Tyre Guide content and tools.
- `js/main.js`: product popup now has clickable sizes that list compatible vehicles from `js/fitments.js` and send a WhatsApp enquiry (product, size, vehicle).
- New pages: `brands.html` (Other Brands), `tyre-guide.html`. `about.html` and `index.html` were rebuilt; the other pages keep their content with the new header, footer and styling.
- To review before publishing: the Message from the Proprietor on `about.html` is a draft, and the timeline labels (Growth, Workshop) need confirmed years.

## Modifications round (v3)
- `css/v3.css` is the newest layer (after v2.css). `js/discover.js` is the combined "Find the right tyres" section (brand logos + search by size, vehicle, brand); it replaces the old finder.js and the separate Continental and Other Brands sections on the homepage and Tyre Finder page. `continental.html`, `brands.html`, `jk-tyre.html`, `bridgestone.html` still exist.
- `js/anatomy.js`: 3D-style tyre cutaway (canvas, no libraries). The sidewall markings zoom lives in `js/guide.js`.
- Brand logos: add `images/brands/continental.svg|png`, `jk-tyre`, `bridgestone`. Until then the brand name is shown. Header/footer logo: `images/logo.png` is shown beside the KUNDAN TYRE text, never instead of it.
- About: Our Journey timeline removed; Our Team added (no photographs).

### Round 2 changes
- Hero "Find your tyre" card removed; the homepage keeps "Find the right tyres. / Brands we offer".
- Header nav trimmed to 8 links (Home, About, Tyre Finder, Continental, Services, Tyre Guide, Gallery, Contact).
- Tyre Finder page uses `data-mode="finder"` on the discover section: choose size or vehicle first, no brand logos or range.
- Enquiry forms open WhatsApp directly (no confirmation step).
- Tyre Guide: pressure tab removed, real-tread under/over visual, animated rotation, animated diagnosis symptoms.
- Footer "Call us" includes Rahul Prajapati; About no longer shows the "since its early days" badge.
