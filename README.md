# Muscat Commercial Services: website redesign

A static landing page with a Supabase back end and a staff CMS at `/admin`.
No build step: every file is plain HTML, CSS and JavaScript.

**Design idea:** an engineer's drawing sheet on Gulf petrol blue, with site-safety yellow as the only accent.
The hero is a nine-storey elevation that draws itself; the projects section draws each building at its real number of floors.

## What is on the page

| Section | What it does |
|---|---|
| Hero | Elevation drawing draws itself, floor lights switch on one by one, numbers count up, live "Open now / Closed" badge in Muscat time |
| Client marquee | Speeds up with scroll speed |
| Services | Accordion with sweep hover |
| Projects | Towers grow from the ground; pick one for details and an optional photo |
| Engineer | Quote lights up word by word as you scroll |
| Plans | Two-question finder highlights the right plan; "Choose" pre-fills the quote form |
| Process | Dashed line is drawn by scrolling |
| Registrations | Tap any number to copy it |
| Quote form | Two steps, validation, saved to the database, WhatsApp fallback |

Performance notes: fonts and libraries are self-hosted (no third-party requests), the artwork is inline SVG (no images to download), motion respects `prefers-reduced-motion`, and the page works without JavaScript animation if a library fails.

## Files

```
index.html            the landing page
css/styles.css        all styles
js/config.js          PASTE YOUR SUPABASE URL + KEY HERE
js/content.js         built-in content (also the fallback if the database is empty)
js/main.js            rendering, form, plan finder
js/motion.js          scroll and hover motion (GSAP, ScrollTrigger, Lenis)
js/vendor/            third-party libraries, self-hosted
admin/                the staff CMS (index.html, admin.js, admin.css)
supabase/schema.sql   database tables, security rules, image bucket
netlify.toml          cache and security headers (Netlify)
```

## Set up the back end (about 10 minutes)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, press **Run**.
3. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key into `js/config.js`.
4. Open **Authentication > Users > Add user**, create the staff login (email and password, tick "Auto confirm").
5. Open **Authentication > Sign In / Providers** and turn **off** "Allow new users to sign up", so only the user from step 4 can use the CMS.

The anon key is meant to be public. Security comes from the row-level rules in `schema.sql`:
visitors can read content and submit a quote request, and nothing else. Only the signed-in staff user can read requests, edit content or upload images.

## Deploy (about 2 minutes)

The site must be reachable by a public link. Any one of these works:

- **Netlify Drop:** go to https://app.netlify.com/drop and drag the whole project folder in. You get a link straight away.
- **Vercel:** `npx vercel --prod` inside the folder (framework: Other, no build command, output directory `.`).
- **GitHub Pages:** push the folder to a repo, then Settings > Pages > deploy from branch `main`, folder `/ (root)`.

After deploying, open `https://YOUR-LINK/admin/` and sign in.

## Using the CMS

- **Quote requests:** newest first. Change the status (New, Contacted, Won, Lost), delete, or download a CSV.
- **Every other item in the sidebar** edits one section of the page. Change text, add or remove items, reorder with the arrows, upload a photo, then press **Save and publish**. The website updates on the next load, with no redeploy.
- **Restore original text** puts a section back to the content in `js/content.js` (it only saves when you press Save).

Opening days in "Contact and hours" use numbers: 0 = Sunday, 1 = Monday, ... 6 = Saturday.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. With an empty `js/config.js` the site runs on built-in content and the quote form falls back to WhatsApp.

## Handover checklist

- [ ] Supabase project created and `schema.sql` run
- [ ] `js/config.js` filled in and redeployed
- [ ] Staff user created, sign-ups disabled
- [ ] Test quote request submitted and visible in `/admin`
- [ ] Live link and staff login shared with the reviewer

## Content note

The wording and figures come from the existing live site (services, projects, plan prices, registrations, contact details, testimonials). The testimonial and response-time wording was lightly rewritten, and the claims (98% on time, 16+ years) should be confirmed with the client before launch. The original site gives different response times in two places (24 hours in the FAQ, 4 hours on Premium Care); this version states both clearly by plan.
