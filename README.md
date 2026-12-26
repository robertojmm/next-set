# Next Set

A web app to log gym workouts. Work in progress.

## Running it

It needs Node 22.20 or later and pnpm 10.

```sh
pnpm install
cp .env.example .env.local   # and set AUTH_SECRET
pnpm start:db   # local Postgres with PGlite, no Docker needed (leave it running)
pnpm migrate    # in another terminal
pnpm seed       # load the exercise catalog
pnpm invite     # a link to create your account
pnpm dev        # http://localhost:3000
```

## Accounts

Signing up needs an invitation: a link that works once, for 7 days. `pnpm invite` prints one for the first account, in the database of `DATABASE_URL`. From then on, any member can invite friends from the home page, with up to 3 invitations waiting at a time.

## On a phone

Open the deployed app in Chrome for Android and choose Install app in its menu. It needs HTTPS and a connection: there is no offline mode.

To be notified when a rest ends, set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` with the output of `pnpm exec web-push generate-vapid-keys`. Without them the app works the same, but does not offer notifications.

## Checks

```sh
pnpm check      # format and lint; `pnpm format` fixes them
pnpm typecheck
pnpm test       # against an in-memory Postgres
pnpm build
```

## Credits

The exercise catalog is a selection from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), whose data is in the public domain. Its images are not, so they are not used here.

The drawings in `public/exercises` are by [Everkinetic](https://github.com/everkinetic/data), taken from [wger](https://wger.de), under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). They have been resized and converted to WebP, and keep that license.
