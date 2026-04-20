# CampusCal

A Notion-style campus calendar that solves three real problems for students on a multi-section campus:

1. **"What's next?"** — a live dashboard showing the current class, the next class, today's remaining schedule.
2. **"Where can I study right now?"** — a room finder that shows unoccupied rooms and when they'll next be used.
3. **"When are we free?"** — group invites + an algorithmic intersection of every member's free time.

Built as an end-term React project.

## Tech stack

- **React 18** + **Vite** + **JavaScript**
- **Tailwind CSS** for styling
- **React Router v6** (protected routes, nested routes, URL-params view state)
- **Firebase** Auth (email + Google) + Firestore (real-time subscriptions)
- **SheetJS (`xlsx`)** for client-side timetable parsing
- **`date-fns`** helpers (and a small `utils/time.js` for HH:MM arithmetic)
- **Context API + custom hooks** for global state (no Redux)

## Setup

1. `npm install`
2. Create a Firebase project at <https://console.firebase.google.com>:
   - Enable **Email/Password** and **Google** sign-in.
   - Create a **Firestore** database (start in test mode for local dev).
3. Copy `.env.example` to `.env` and fill in the Firebase web-app credentials.
4. `npm run dev` → open <http://localhost:5173>

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the built bundle

## Folder layout

```
src/
  components/    UI + feature components (calendar/, dashboard/, rooms/, groups/, layout/, ui/)
  pages/         One file per route
  hooks/         useAuth, useEvents, useNow, useRoomBookings, useMyGroups, useGroupMembersEvents
  context/       AuthContext, CalendarContext
  services/      firebase.js, auth.js, events.js, groups.js, importer.js
  utils/         time.js, colors.js, layout.js, freeSlots.js, rooms.js
```

## React concept coverage

| Concept | Where it lives |
|---|---|
| Functional components | everywhere |
| Props & composition | `EventBlock` inside `DayColumn` inside `WeekGrid` |
| `useState` | every form, toggles, modals |
| `useEffect` | auth listener, Firestore subscriptions, `useNow` interval |
| Conditional rendering | loading / empty / error states on every page |
| Lists & Keys | event lists, room cards, group cards |
| Lifting state up | `CalendarContext` shared by Dashboard / Calendar / Rooms |
| Controlled components | every form field |
| React Router | `App.jsx`, `RequireAuth`, `useParams`, `useSearchParams` |
| Context API | `AuthContext`, `CalendarContext` |
| `useMemo` | overlap-lane layout, week-by-day grouping, common-free computation, room status |
| `useCallback` | picked-time handler on Rooms page, member toggles on groups page |
| `useRef` | file input on Import page, scroll-to-8am on week grid mount |
| `React.lazy` + `Suspense` | every non-shared route in `App.jsx` |

## Firestore data model

```
users/{uid}
  displayName, email, photoURL, createdAt

events/{id}
  ownerUid, calendarId, title, location, instructor,
  dayOfWeek (0–6) or date ("YYYY-MM-DD"),
  startTime, endTime, recurrence ("weekly"|"once"), color, createdAt

roomBookings/{eventId}          — shadow of events, minus private fields
  location, dayOfWeek, date, startTime, endTime, recurrence

groups/{id}
  name, inviteCode, ownerUid, memberUids[], createdAt
```

`roomBookings` is a deliberate data-minimization design: it holds only what "Free Right Now" needs, and it's safe for all authenticated users to read — whereas `events` should only be read by the owner (and by group members via the `in` query).

### Suggested Firestore security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }

    match /events/{id} {
      allow read: if request.auth != null &&
        (resource.data.ownerUid == request.auth.uid ||
         exists(/databases/$(database)/documents/groups/$(request.auth.uid)));
      // Simpler rule: owner-only; groups page uses the in-query which still
      // requires each event's ownerUid to match one of the auth'd user's friends.
      // Tighten this for production.
      allow write: if request.auth != null && request.resource.data.ownerUid == request.auth.uid;
    }

    match /roomBookings/{id} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }

    match /groups/{id} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == request.resource.data.ownerUid;
      allow update: if request.auth != null &&
        request.resource.data.memberUids.hasAny([request.auth.uid]);
    }
  }
}
```

## Known limitations

- Room finding depends on events having a parseable location. Free-text locations ("see group chat") won't contribute to occupancy.
- Free-slot computation only considers weekly-recurring events. One-off events are ignored.
- Drag-to-reschedule is out of scope.
- Group size is capped at 30 members (Firestore `in` query limit).

## Deployment (Vercel)

The project ships with a `vercel.json` that tells Vercel to use the Vite preset and to rewrite unknown routes to `/` so React Router works after a page refresh.

### One-time setup on Firebase

1. **Firestore** → Rules: paste the rules from the section above (or keep test-mode rules while developing).
2. **Authentication** → Sign-in method: enable **Email/Password** and **Google**.
3. **Authentication** → Settings → **Authorized domains**: add your Vercel preview + production domains (e.g. `your-project.vercel.app`). Google sign-in will refuse to pop up on any domain not in this list.

### Deploy from GitHub

1. Push this repo to GitHub (the `.gitignore` keeps `.env` and `node_modules` out).
2. On Vercel: **New Project → Import** this repo. Framework preset is auto-detected as Vite.
3. In **Environment Variables**, add all six `VITE_FIREBASE_*` keys (same names and values as in your local `.env`).
4. Deploy.

### Deploy with Vercel CLI

```bash
npm i -g vercel
vercel          # first deploy — follow prompts
vercel env add VITE_FIREBASE_API_KEY production   # repeat for each key
vercel --prod   # redeploy with env vars
```

### Local build check before deploying

```bash
npm run build
npm run preview   # serves the dist/ folder on http://localhost:4173
```
