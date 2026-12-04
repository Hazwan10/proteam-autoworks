# ProTeam Autoworks UTHM

Online booking and repair tracking for the student-run workshop at Block G2, FKMP, UTHM.
Built for BIW 30503 Web Project Management.

**Live site:** https://wpm-group5.netlify.app

| Page | What it does |
|---|---|
| `/` | Service catalogue from the database, with search and category filter |
| `/book` | Booking form with live free places and a Booking Reference ID |
| `/track` | Repair status and technician remarks, by reference ID or plate number |
| `/admin` | Staff login, bookings, status updates, remarks, and services |

**Stack:** Next.js, TypeScript, Tailwind CSS, Firebase (Cloud Firestore and Authentication), Netlify.

## Run it on your computer

You need Git, Node.js 24 and a free Firebase account.

```
git clone https://github.com/ManSyah1029/wpm-group5.git proteam-autoworks
cd proteam-autoworks
```

Then do steps 1 and 2 below. Step 3 is only for putting the site online.

**Joining the team's existing Firebase project?** Ask the owner to add you under **Project settings > Users and
permissions**, then skip to point 4 of step 1. That database is the one the live site uses, so your test
bookings will appear there. To work without touching it, use the emulator described further down.

## Set up Firebase and Netlify

### 1. Firebase (database and staff login)

1. Create a project at https://console.firebase.google.com. The free Spark plan is enough.
2. Open **Firestore Database > Create database**. Choose the **Standard** edition, the location
   **us-east5 (Columbus, Ohio)**, and **production mode**. Netlify's free plan runs the site in Ohio, and
   one page makes several database requests, so the database belongs next to it and not in Singapore.
   The location cannot be changed later.
   Production mode refuses every browser, which is what this site needs.
3. Open **Authentication > Get started > Email/Password** and turn it on.
4. Open **Project settings > General** and note the **Web API Key**. If it is missing, add a web app there.
5. Open **Project settings > Service accounts > Generate new private key**. Rename the file to
   `service-account.json` and put it in this folder. **It opens your whole database. Never share it,
   upload it or send it in a chat.** Git ignores it.

### 2. Fill the database

```
npm install
```

Copy `.env.example` over `.env.local`, then open `.env.local` and paste the Web API Key after `FIREBASE_WEB_API_KEY=`.

```
npm run firebase:setup
```

This saves the services, time slots and sample bookings, creates the demo staff login, and writes
`.env.netlify` with the values Netlify needs. Keep that file private too. Now start the site:

```
npm run dev
```

Open http://localhost:3000. The staff page is at http://localhost:3000/admin, and its login page shows the demo account.

### 3. Netlify (website)

Netlify needs the finished build, so dragging this source folder can publish raw files and show
"Page not found". The commands below build the site on your computer and send the result.

Run them in a copy of this folder that holds only `public`, `src`, `package.json`, `package-lock.json`,
`next.config.ts`, `tsconfig.json` and `netlify.toml`. **Do not deploy from a folder that holds `.env.local`,
`.env.netlify` or `service-account.json`**, because the build packs `.env.local` into the server.

```
npm ci
npx netlify-cli@27 login
npx netlify-cli@27 link --name your-project-name
npx netlify-cli@27 env:import ../proteam-autoworks/.env.netlify
npx netlify-cli@27 deploy --prod
```

Leave out `--prod` for a free draft link. If visitors are asked to log in to Netlify, set
**Project configuration > General > Visitor access > Project visibility** to **Public**.

Check on the live link that:

- The home page lists 8 services.
- A test booking gives a reference ID, and `/track` finds it.
- The demo login works, and a status change shows on `/track`.

**Save your credits.** Netlify's free credit plan gives 300 credits a month, and each production deploy
uses 15. At zero, the site is paused until the next month. Use draft deploys while you work and
`--prod` only when a change is ready.

## Test on your own computer without Firebase

The Firebase emulator needs Java 21 or newer. `npm test` starts it, runs the database tests, and stops it.

To run the whole site on it, put these in `.env.local`, start `npm run firebase:local`, then run
`npm run firebase:setup` and `npm run dev` in a second terminal. The data disappears when it stops.

```
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
GCLOUD_PROJECT=demo-proteam
FIREBASE_WEB_API_KEY=local
DEMO_STAFF_EMAIL=duty.staff@proteam.example
DEMO_STAFF_PASSWORD=ProTeam-Demo-2026
```

## Before you submit

- **Prices and durations are samples.** Enter ProTeam's own in **Admin > Services**, then set
  `PRICES_ARE_SAMPLE` to `false` in `src/lib/site.ts`. This removes the note under the catalogue.
- **Photos are stand-ins.** They do not show ProTeam. Replace the files in `public/images`, then
  update the alt text in `src/app/(site)/page.tsx` and the list in `src/app/(site)/credits/page.tsx`.
- **Holidays.** Only 25 December 2026 is closed. In Firestore, add a document to `closed_dates` whose
  ID is the date, such as `2026-12-31`, with a text field `reason`.
- **Capacity.** Each time slot takes 2 cars. Change `capacity` in the `time_slots` documents.
- **Seed bookings are made up.** Their dates are set relative to the day you run the setup. For fresh
  dates, run `npm run firebase:setup -- --reset`. **This deletes every booking and service first.**

## Before real customers use it

Delete `DEMO_STAFF_EMAIL` and `DEMO_STAFF_PASSWORD` in Netlify and deploy again, so the login page
stops showing them. Then delete that user in Firebase Authentication, because anyone could have used it.
For each real staff member, add a user in Authentication, then add a document to `staff_profiles`
whose ID is the user's UID, with a text field `full_name`. Deleting that document ends their access at once.

## Database structure

Firestore stores documents in collections. Staff logins are in Firebase Authentication.

| Collection | Document ID | Fields | Linked to |
|---|---|---|---|
| `service_categories` | 1, 2, 3, 4 | `name`, `sort_order` | |
| `services` | UUID | `name`, `name_key`, `description`, `duration_minutes`, `starting_price`, `is_active`, `created_at`, `updated_at` | `category_id` to `service_categories` |
| `time_slots` | 1 to 8 | `start_time`, `capacity`, `is_active` | |
| `closed_dates` | the date | `reason` | |
| `booking_counters` | the year | `last_number` | |
| `staff_profiles` | Authentication UID | `full_name` | Firebase Authentication user |
| `bookings` | UUID | `reference_id`, `reference_key`, `booking_date`, `start_time`, `customer_name`, `phone`, `email`, `plate_number`, `car_model`, `status`, `created_at`, `updated_at` | `service_id` to `services`, `time_slot_id` to `time_slots` |

Each booking also holds two nested parts: `service`, a copy of the service's name, description and duration
when it was booked, and `updates`, the list of statuses and technician remarks.

**How double booking is prevented.** `createBooking` in `src/lib/database.ts` runs as one Firestore
transaction. It reads the year's counter, counts the cars already in the slot, then saves the booking and
the new counter together. If two people book at once, Firestore lets one finish and runs the other again,
so the second person sees that the slot is full.

**Who can read it.** `firestore.rules` refuses every browser. Only the website's server has the service
account, and every staff function checks the login first.

**Limits.** The free plan allows 50,000 document reads a day. The staff list shows the latest 500 bookings,
and older ones appear when a date is chosen.

## Online testing for the report

Test the **live** address, because online tools cannot reach `localhost`.

1. Run PageSpeed Insights (https://pagespeed.web.dev), mobile and desktop, on `/`, `/book` and `/track`.
2. Run WAVE (https://wave.webaim.org) on the same pages.
3. Save a screenshot of each first result. This is your "before".
4. Pick real findings, fix them, and deploy again.
5. Run the same test on the same page and save the "after".
6. Record each one:

| Tool | Page | Finding | Fix (file changed) | Before | After |
|---|---|---|---|---|---|
| | | | | | |

PageSpeed scores change a little between runs. Run each test three times and report the middle score.
`/admin/login` scores low on SEO on purpose, because staff pages are hidden from search engines.

## Working on the code together

Each person clones the repository and commits from their own GitHub account.

```
git pull
git switch -c short-name-of-the-change
npm run lint
git add .
git commit -m "Say what changed"
git push -u origin short-name-of-the-change
```

Then open a pull request on GitHub and ask another member to check it before it is merged. Git ignores the
key files, so never force them in with `git add -f`.

## Where things are

```
src/app/(site)/  public pages
src/app/admin/   staff pages
src/app/api/     free places and tracking
src/components/  forms, catalogue, tracker
src/lib/         site facts, booking rules, database and login
scripts/         Firebase setup, starting data and tests
firestore.rules  database access rules
netlify.toml     build settings
```

### Motion and glass

| Effect | Library | File |
|---|---|---|
| Inertial wheel scrolling on public pages | Lenis | `src/components/site-effects.tsx` |
| Home page scroll scenes: hero photo, repair stages, photo reveals | GSAP ScrollTrigger | `src/components/home-scenes.tsx` |
| Magnetic buttons | Motion | `src/components/magnetic.tsx` |
| Category filter, progress bar, booking confirmation | Motion | the component for each |
| Glass header and hero panel, corner sizes | CSS | `src/app/globals.css` |

These load after the page itself, and they turn off for visitors who ask for reduced motion.
If Windows has **Settings > Accessibility > Visual effects > Animation effects** off, you will not see them.
