# PiloteHQ

## What this app does

Person-centric dashboard for managing Christophe's working relationship with Charles Drappier. Tracks tasks, commitments with deadlines, and quick stats in a single command-center view.

## Stack

Express.js · EJS · PostgreSQL (Neon) · plain CSS (no build step)

## Directory map

- `server.js` — entry point: middleware wiring, route mounts, app.listen
- `routes/` — Express Routers grouped by feature (one file per group)
- `db/` — all database queries; `db/index.js` owns the Pool, entity files own queries
- `migrations/` — `node-pg-migrate`-style JS migration files (timestamp-prefixed)
- `views/` — EJS templates; `layout.ejs` is the landing page, `dashboard.ejs` is the app
- `views/partials/` — landing page sections included by layout.ejs
- `public/css/` — global CSS (design tokens in `theme.css`)
- `lib/` — shared utilities (landing-context builder)

## Database

- `users` — Polsia-synced end-user accounts with subscription fields (core template table)
- `tasks` — work items tied to Charles; fields: title, priority (urgent/high/normal/low), status (open/done)
- `commitments` — logged promises with deadlines; fields: title, description, due_date, status (pending/delivered/missed), made_by (christophe/charles)
- `_migrations` — migration run tracking (managed by migrate.js)

## External integrations

None currently.

## Recent changes

- 2026-05-13: Added tasks table, commitments table, db/ query layer, routes/dashboard.js, views/dashboard.ejs — full person dashboard MVP
