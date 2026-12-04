# Onyx Academy — School Website

Static website for Onyx Academy, Shanzu (Playgroup to Grade 6).
Brand colors: grey, white and red.
No build step, no dependencies — works offline and can be hosted anywhere.

## View it

Double-click `index.html` to open it in a browser, or serve the folder:

```sh
npx serve .
```

then open the shown address (any static server works, e.g. VS Code "Live Server").

## Pages

- `index.html` — home: intro, auto-playing slideshow of major activities, news, highlights
- `about.html` — about, history, vision/mission, staff
- `learning.html` — classroom learning, coding & robotics (Smart Brain Kenya), My Book Buddy, preschool, enterprise project
- `activities.html` — swimming program, culture days, trips, cooking, playgroup activities
- `gallery.html` — photo gallery grouped by category with a filter: Coding & Robotics, Graduation 2026, Swimming, Playgroup Hands-On, Trips, Culture Days, Cooking, Our School
- `admissions.html` — 2027 admissions + inquiry form
- `contact.html` — visit/call/email details

Shared: `styles.css` (styling), `script.js` (menu, slideshow, gallery filter, footer year, inquiry form),
`cms.js` (shared CMS library), `cms-data.js` (published edits, created from Admin).

## Owner dashboard (`/admin`)

The school owner edits the website at the **admin page** (`admin/index.html`, route `/admin`
when hosted). They can change text, upload/replace photos, post news notices, toggle the
announcement bar, and update the phone number and email everywhere at once.

- Starting passcode: `onyx2027` (change it in Admin > Backup, publish & settings).
  Note: this is a soft lock against casual visitors, not real security.
- The dashboard needs the site served over http(s) — via hosting, VS Code "Live Server",
  or a static server — not opened as `file://`, otherwise edits can't reach the site.
- Edits preview instantly in that browser. To make them live for **everyone**, the owner
  clicks **Download publish file** and uploads the resulting `cms-data.js` next to
  `index.html` on the hosting. Backups (Download/Restore backup) are JSON files.
- Slideshow photos (6) and gallery highlights are replaceable from Admin > Photos.

## Photos (`images/`)

All photos use descriptive names by category, verified against their actual content:

- `coding-*` — coding & robotics lessons, incl. Smart Brain Kenya trainer (5)
- `graduation-2026-*` — Class of 2026 graduation portraits, certificates, cake, assembly (7)
- `swimming-*` — pool lessons with coaches (4)
- `playgroup-*` — hands-on activities: puzzle mats, foam letters, artwork, colouring (5)
- `trips-*` — Fort Jesus, farm visits, market visit, outings, meals (12)
- `culture-day-*` — traditional dress and reading performance (3)
- `cooking-*` — cooking days: chef hats, dough, mixing (4)
- `learning-enterprise-shop-roleplay.jpg` — Grade 2 enterprise money roleplay (1)
- `school-*` — learning murals, school building, uniform crest (3)
- `director.jpeg` — Director portrait

One file, `graduation-2026-graduates-row.jpg`, was taken sideways and is straightened
with CSS (`.rotate-90`) in the gallery.

Tips: landscape photos around 1200px wide work best; keep each file under ~500KB.

## Inquiry form delivery

Submissions are emailed automatically to `onyxacademy2019@gmail.com` via the free
FormSubmit relay (no account needed). **Important:** after the very first submission,
FormSubmit sends an *activation email* to the school address — it must be opened and
confirmed, otherwise inquiries will not arrive. If automatic sending ever fails
(e.g. visitor is offline), the form falls back to opening the visitor's email app
with everything prefilled.

## Details used (please confirm)

- Email: onyxacademy2019@gmail.com
- Phone: **0725 535 887**
- Location: Majaoni, Shanzu, along Utange Road, Mombasa.
- Coding & robotics partner: Smart Brain Kenya.
- Staff names, roles, photos and the Director's message: still to be provided.
- Full school background/history: founding year 2019 used; fuller story still welcome.
