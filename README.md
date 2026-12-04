# ProTeam Autoworks UTHM

Online car service booking and live repair tracking for the student-run workshop at Block G2, FKMP, UTHM.

**Live site:** https://wpm-group5.netlify.app

| Page | What it does |
|---|---|
| `/` | Service catalogue with search and category filter |
| `/book` | Booking form with live free places and a Booking Reference ID |
| `/track` | Repair status and technician remarks, by reference ID or plate number |
| `/admin` | Staff login, bookings, status updates and services |

**Built with** Next.js, TypeScript, Tailwind CSS, Firebase (Firestore and Authentication), GSAP, Motion, Lenis and Netlify.

Prices, photos and sample bookings are placeholders.

## Run it on your computer

You need Git, Node.js 24 and a free Firebase account.

1. Get the code:

   ```
   git clone https://github.com/ManSyah1029/wpm-group5.git proteam-autoworks
   cd proteam-autoworks
   npm install
   ```

2. Create a project at https://console.firebase.google.com, then:
   - Create a **Firestore Database** (Standard edition, production mode).
   - In **Authentication**, turn on **Email/Password**.
   - In **Project settings > Service accounts**, generate a private key and save it in this folder as `service-account.json`.
3. Copy `.env.example` to `.env.local` and fill in the **Web API Key** from **Project settings > General**.
4. Add the sample data and start the site:

   ```
   npm run firebase:setup
   npm run dev
   ```

Open http://localhost:3000. The staff login page shows the demo account.

Never share `service-account.json`, `.env.local` or `.env.netlify`. Git ignores all three.

## Deploy to Netlify

Deploy from a copy of this folder without the three private files, because the build packs `.env.local` into the server.
`npm run firebase:setup` creates `.env.netlify`, which holds the values Netlify needs.

```
npm ci
npx netlify-cli@27 login
npx netlify-cli@27 link --name your-project-name
npx netlify-cli@27 env:import path/to/.env.netlify
npx netlify-cli@27 deploy --prod
```

## Tests

`npm test` runs the database tests on the Firebase emulator. It needs Java 21 or newer.

## Folders

```
src/app/(site)/  public pages
src/app/admin/   staff pages
src/app/api/     free places and tracking
src/components/  forms, catalogue, tracker and animations
src/lib/         booking rules, database and login
scripts/         Firebase setup, sample data and tests
```
