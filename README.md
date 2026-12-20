# Kundan Tyre website

Plain HTML, CSS and JavaScript. No build step. Open index.html to view it.

## Photos
See PHOTOS.txt. Put files in images/ with the listed names; the site picks them up.

### Gallery
Two folders: `images/gallery/tyre/` and `images/gallery/car/`. Drop photos in with any file names, then run `python3 make-gallery.py` (Cloudflare does this for you if you use the build command below).
Without that step the page still finds files named 1.jpg, 2.jpg, 3.jpg and so on inside each folder.
On every page load both folders are reshuffled and mixed so visitors see tyre and car photos equally, in random order.

### Home page photos
The four pictures under "From the workshop" on the home page come from their own folder, `images/home/`, and never change or shuffle (first 4 files in name order, or 1.jpg to 4.jpg). They are separate from the Gallery page. Run `python3 make-gallery.py` after adding them.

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
- `css/v2.css` is a layer on top of `css/style.css` (graphite, white and Continental yellow).
- `css/v4.css`: English/Hindi toggle styling, phone layout fixes, Hindi typography.
- `js/i18n.js` + `js/hi.js`: English/Hindi toggle (English by default, choice remembered). `hi.js` maps the exact English text to Hindi; edit the Hindi on the right of any line to change it. New English text with no entry simply stays in English.
- `js/v2.js`: homepage finder, logo showcase, tabs, timeline, product filters.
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

## Modifications round (v5)
- `css/v5.css` is the newest layer. `js/anim.js` holds the animated service scenes (light theme, car + technician + equipment for each service); they replace the service photographs on `services.html`, in the service popups and in the home page "The workshop" tabs. Edit a scene in the `S` object in that file.
- Home page: Customer reviews section removed; "Ashish Kundan" proprietor section (photo: `images/about/ashish-kundan.jpg`) added after "Why choose Kundan Tyre".
- Gallery: `images/gallery/tyre/` and `images/gallery/car/`, reshuffled and balanced on every refresh.
- The floating Call button pulses like the WhatsApp one.

## Modifications round (v6)
- Home page: "Meet our team" section removed. The proprietor section now has "Read his message" and "Meet our team" (opens the team on the About page).
- Location cards (home, About, Contact): one plain line "Working hours: Monday – Sunday, 10:00 AM – 8:00 PM" added; the Google reviews button is removed for now (add it back later next to Get directions).
- Hindi: the proprietor quote, all names (Ashish Kundan, Raman Yadav, Vishal Prasad, Rahul Prajapati, Rahul Yadav) and the round monogram badges now switch to Devanagari. English remains the default; the visitor's choice is remembered.
- Home photos moved to `images/home/` (4 permanent pictures); the Gallery page uses `images/gallery/`.
- Home hero: the rotating wheel / logo is removed; the hero shows only the background photo, headline and buttons.
- Home page: the "Find the right tyres" finder is replaced by the Continental tyre range. "Tyre Finder" is removed from the menu and from the About and Tyre Guide buttons. `tyre-finder.html` is no longer linked or in the sitemap and can be deleted (the Tyre Guide size lookup in `js/v2.js` still links to it).
