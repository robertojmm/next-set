<p align="center">
  <img src="src/app/icon.svg" alt="" width="110" />
</p>

<h1 align="center">Next Set</h1>

<p align="center">Log your gym workouts set by set: what comes next, what you lifted last time and when the rest is over.</p>

<p align="center">
  <a href="https://github.com/robertojmm/next-set/actions/workflows/ci.yml"><img src="https://github.com/robertojmm/next-set/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-149ECA?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-0891B2?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white" alt="PWA" />
  <img src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />
</p>

<p align="center"><a href="https://next-set-steel.vercel.app/sign-in"><b>Try the demo</b></a>: no sign-up, three weeks of made-up workouts to play with</p>

<table align="center">
  <tr>
    <td><img src="screenshots/sets.webp" alt="The sets of an exercise, with what was lifted the last time and the rest timer" width="230" /></td>
    <td><img src="screenshots/raise.webp" alt="An exercise that offers to add weight, as every set reached its highest target the last time" width="230" /></td>
    <td><img src="screenshots/progress.webp" alt="The progress of an exercise, with its best set and the charts of weight and repetitions" width="230" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/workout.webp" alt="A workout, with its exercises and how many sets of each are done" width="230" /></td>
    <td><img src="screenshots/exercise.webp" alt="An exercise, with drawings, muscles and equipment" width="230" /></td>
    <td><img src="screenshots/trainer.webp" alt="The questions that make the prompt for an AI to design a routine" width="230" /></td>
  </tr>
</table>

## Contents

- [Features](#features)
- [Highlights](#highlights)
- [Design decisions](#design-decisions)
- [Privacy and security](#privacy-and-security)
- [Stack](#stack)
- [Running it](#running-it)
  - [Checks](#checks)
- [Accounts](#accounts)
  - [Demo accounts](#demo-accounts)
- [Database](#database)
- [Versioning](#versioning)
- [Deployment (Vercel)](#deployment-vercel)
- [How it was built](#how-it-was-built)
- [Credits](#credits)
- [License](#license)

## Features

- **Routines** with as many days as wanted. The home page proposes the day that comes next, and a free workout is always one tap away.
- **Workouts** in any order: pick an exercise, tick each set, add or remove sets, and add, remove or swap exercises on the go without changing the routine. The weights and repetitions of the last time are already filled in, and when every set reached its highest target, it offers to add weight.
- **Rest timer** that starts with each set, stays in sight on every page and beeps at the end. It can also notify the phone, even locked or with the app closed.
- **A trainer with no AI bill.** A few questions make a prompt for ChatGPT, Claude or any other AI, and its answer is pasted back to create the routine.
- **80 exercises** with their muscles, equipment and instructions, 75 of them with drawings, to search and filter by muscle or by whether they use a machine. They are counted in repetitions or in seconds.
- **Progress** of each exercise: the best set ever, and a chart of the heaviest one of each workout.
- **Discarded exercises.** Whoever cannot do an exercise, or has no machine for it, discards it. It is no longer offered in new routines or in the prompt for the AI, and the routines that have it propose others for the same muscle.
- **History** of every workout, with a calendar of the days trained and the weekdays chosen to train. A workout can be moved to another day, and all of them can be downloaded as CSV for a spreadsheet, or as JSON together with the routines.
- **In English and Spanish**, exercises and their instructions included.
- **Accounts** by invitation, with a recovery code in case the password is forgotten.
- **A demo** to try it without an invitation.
- **Installable** as an app, from the More page. Opening it needs a connection.

## Highlights

- **A bad signal does not lose a set.** Each set is saved as it is ticked. One that does not reach the server is [kept on the device](src/app/workouts/%5Bid%5D/use-set-rows.ts), survives closing the app, and is sent again when the connection comes back.
- **Notifications from the server.** Android freezes the pages in the background, so a timer on the phone would never fire. The [server waits](src/notifications/actions.ts) for the rest to end after answering, and then sends a Web Push that wakes the [service worker](src/notifications/service-worker.js). Skipping or extending the rest [takes back](src/notifications/rest.service.ts) the previous one.
- **The answer of an AI is not trusted.** The JSON is [cleaned](src/routines/parse-json.ts) of the Markdown some chats add, [validated](src/routines/routine.schema.ts) with Zod and [checked](src/routines/read-routine.ts) against the catalog. The user sees the routine before anything is saved.
- **Invitations safe from races.** An invitation is [claimed in a single update](src/auth/invitations.service.ts), so two people cannot use the same one, and is [given back](src/auth/sign-up.service.ts) if the account could not be created.
- **Tested against a real Postgres.** The tests of the services run on [PGlite](https://pglite.dev), an actual Postgres in memory, with the real migrations and no Docker.

## Design decisions

- **A workout copies the plan when it starts.** Changing or deleting a routine later never alters the workouts already done.
- **One open workout per user**, guaranteed by a [partial unique index](src/database/migrations/006_workouts.ts) and not only by the code.
- **Functions instead of layers.** The services are plain functions that receive the database. For an app of this size, a hexagonal architecture would be more code than logic.
- **No API of its own.** Pages read the database in server components and write through server actions, which check the session and validate what they receive. The only endpoints are those of Better Auth and the [download of the data](src/app/account/download/%5Bformat%5D/route.ts), as a browser needs a url to save a file.
- **No email.** Accounts only need a username and a password. Whoever forgets the password sets a new one with a recovery code, which works once and gives another.
- **The language is in a cookie, not in the URL.** The pages with content are private, so there is nothing for a search engine to index, and links work for everybody. Until one is chosen, it is that of the browser.
- **Texts without a library.** Each language is a [typed object](src/i18n/en.ts), with functions for plurals and values. A missing translation does not compile.
- **Progress is what was lifted, not a formula.** The [chart](src/app/exercises/%5Bslug%5D/progress-chart.tsx) shows the heaviest set of each workout, with weight and repetitions apart, instead of an estimated strength. It is plain SVG, with no library.
- **The app proposes, the user decides.** Adding weight takes a tap, and [discarding an exercise](src/exercises/discarded.service.ts) marks it in the routines that have it, but never removes it from them.

## Privacy and security

- Signing up needs an invitation, except for the demos, and every page needs a session, other than those to sign in, sign up and recover the account.
- Every query on routines and workouts is limited to their owner.
- Only a SHA-256 hash of each invitation and recovery code is kept, so neither can be read from the database.
- Recovering an account closes all its sessions, in the [same transaction](src/auth/recovery.service.ts) that uses up the code.
- Attempts to recover an account, and those to change the password or delete the account, are limited to 10 every 15 minutes from the same IP address. Signing in is limited too.
- Neither the IP address nor the browser of each session is stored with it. To limit repeated attempts, only a [keyed hash](src/auth/visitor-limit.ts) of the IP address is kept, for a day at most.
- Members can change their password, which closes their other sessions, download their data, and delete their account with everything in it. An [About page](src/app/about/page.tsx) tells them what is kept.
- Notifications carry no data: they only say that the rest is over. The server only sends them to the [push services of the browsers](src/notifications/push-endpoint.ts).

## Stack

- **[Next.js](https://nextjs.org) 16** with the App Router, and **[React](https://react.dev) 19**.
- **[PostgreSQL](https://www.postgresql.org)** through **[Kysely](https://kysely.dev)**, a type-safe query builder.
- **[Better Auth](https://www.better-auth.com)** for accounts and sessions.
- **[Zod](https://zod.dev)** to validate, and **[web-push](https://github.com/web-push-libs/web-push)** for the notifications.
- **[Tailwind CSS](https://tailwindcss.com) 4** for styles.
- Tests with Node's own test runner (`node:test`), run through **tsx**. **[Biome](https://biomejs.dev)** to lint and format, and **GitHub Actions** to check every push.

## Running it

Requires Node.js 22.20 or later and pnpm 10.

```sh
pnpm install
cp .env.example .env.local
```

Set `AUTH_SECRET` in `.env.local` to a long random text. Then leave the database running:

```sh
pnpm start:db
```

And in another terminal:

```sh
pnpm migrate
pnpm seed       # the exercise catalog
pnpm invite     # a link to create your account
pnpm dev        # http://localhost:3000
```

### Checks

```sh
pnpm check      # format and lint; `pnpm format` fixes them
pnpm typecheck
pnpm test
pnpm build
```

## Accounts

An invitation is a link that creates one account and lasts 7 days. `pnpm invite` prints one, for the first account. From then on, any member can invite friends from the More page, with up to 3 invitations waiting at a time.

### Demo accounts

Anyone can try the app from the sign-in page:

- Each visitor gets an account of their own, with a routine and nine workouts made up on the spot.
- A demo cannot invite anybody nor receive notifications.
- At most 5 demos an hour from the same IP address, of which only a keyed hash is kept, and 300 open at once.
- Opening a demo deletes those more than 24 hours old, with everything in them, so no scheduled job is needed.

## Database

`pnpm start:db` runs PGlite, which needs no installation, listens on port 5434 and keeps its data in `.pglite`. Any other Postgres works too: set its url in `DATABASE_URL`.

Migrations are in `src/database/migrations`, listed in its `index.ts`, and are run by hand with `pnpm migrate`.

## Versioning

Before every push, raise the minor version with `pnpm version:minor`, or the patch version with `pnpm version:patch`. The app shows it on the More and sign-in pages.

## Deployment (Vercel)

Every push to `main` is deployed. These environment variables are needed:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Url of a Postgres database, such as one of Neon |
| `APP_URL` | Url of the app, with `https://` and no slash at the end |
| `AUTH_SECRET` | A long random text |
| `VAPID_PUBLIC_KEY` | Optional, for notifications: made with `pnpm exec web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | Optional: the private key made with the public one. Keep it secret |

Changing a variable needs a new deployment.

Migrations do not run on their own. With `DATABASE_URL` and `APP_URL` of production in `.env.prod`, which git ignores, run them before pushing the code that needs them:

```sh
pnpm exec tsx --env-file=.env.prod src/database/migrate.ts
```

The first time, load the catalog and make the first invitation in the same way, with `src/exercises/seed.ts` and `src/auth/invite.ts`.

Load the catalog again whenever `catalog.json` changes. Do it once the new version is deployed, unlike the migrations, as the drawings it refers to come with the code. It updates the exercises and keeps the workouts.

A function waits for each rest to end and then sends its notification. It can run for up to 5 minutes, so rests longer than 4 minutes and 45 seconds do not notify.

## How it was built

I built this project with Claude Code, which wrote most of the code. I decided what to build and how it should behave, and reviewed the work in small steps before each commit.

- **My decisions:** access only by invitation, with members able to invite others; migrations written with Kysely's builder; discarding an exercise when the gym lacks the machine, which routines then take into account.
- **How changes are checked:** service tests run against PGlite, an in-memory Postgres, and CI runs on every push.
- **Why this stack:** I work mainly with NestJS, and I wanted to learn Next.js by building something I use.

## Credits

The exercise catalog is a selection from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), whose data is in the public domain. Its images are not, so they are not used here. The Spanish texts are a translation made for this app.

The drawings in `public/exercises`, also seen in the screenshots, are not covered by the license of the code. They have been cropped, resized and converted to WebP, and keep their own licenses:

- In `everkinetic/`, by [Everkinetic](https://github.com/everkinetic/data), under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- In `workout-guide/`, by [Bryl Lim](https://bryllim.com) for [Workout Guide](https://github.com/bryllim/workout-guide), based on those of Everkinetic, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They have also been recolored.
- Outside those folders, by [Everkinetic](https://github.com/everkinetic/data), taken from [wger](https://wger.de), under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## License

[MIT](LICENSE). Copyright (c) 2026 robertojmm. The drawings in `public/exercises` keep their own license, as said above.
