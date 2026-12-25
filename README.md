# Gym Tracker

A web app to log gym workouts. Work in progress.

## Running it

It needs Node 22.20 or later and pnpm 10.

```sh
pnpm install
cp .env.example .env.local
pnpm start:db   # local Postgres with PGlite, no Docker needed (leave it running)
pnpm migrate    # in another terminal
pnpm seed       # load the exercise catalog
pnpm dev        # http://localhost:3000
```

## Checks

```sh
pnpm check      # format and lint; `pnpm format` fixes them
pnpm typecheck
pnpm test       # against an in-memory Postgres
pnpm build
```

## Credits

The exercise catalog is a selection from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), whose data is in the public domain. Its images are not, so they are not used here.
