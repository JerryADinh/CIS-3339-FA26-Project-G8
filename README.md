# Data Platform

A MEVN-stack (MongoDB, Express, Vue 3, Node.js) web application for nonprofit organizations and their Community Health Workers. CHWs record clients, maintain the services their organization offers, create events, and register clients for events. A dashboard summarizes recent event attendance and clients by ZIP code.

One MongoDB database can hold several organizations. Each backend instance serves exactly one organization, chosen by `ORG_ID`, and every client, event, and service query is limited to that organization.

```text
backend/    Express REST API (auth, org isolation, error handling, db:init)
frontend/   Vue 3 single-page app (Vite, Pinia, Vue Router, Tailwind)
```

More detail: [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md).

## Prerequisites

- **Node.js 20.19+ or 22.12+** (required by Vite 8; developed on Node 24). Check with `node -v`.
- **npm** (comes with Node.js).
- **A MongoDB database**: the course-project MongoDB Atlas cluster whose connection string is in `backend/.env`. If you use Atlas from a new machine, the cluster's **Network Access** list must allow your IP address.
- **Git**, to clone the repository.

## Environment files

Neither `.env` file is committed to git, for security. Both are delivered separately with the project submission. Copy them into place before running anything:

```text
backend/.env
frontend/.env
```

**`backend/.env`**

| Variable | What it does |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `PORT` | Port the API listens on (`3000`) |
| `ORG_ID` | ObjectId of the organization this backend serves |
| `JWT_SECRET` | Secret used to sign and verify login tokens |
| `CORS_ORIGIN` | The only website allowed to call the API: `http://localhost:5173` |
| `SEED_VIEWER_USERNAME` / `SEED_VIEWER_PASSWORD` | Viewer account created by `db:init` (`user` / `user`) |
| `SEED_EDITOR_USERNAME` / `SEED_EDITOR_PASSWORD` | Editor account created by `db:init` (`admin` / `admin`) |

**`frontend/.env`**

| Variable | What it does |
| --- | --- |
| `VITE_ROOT_API` | Backend URL the frontend calls: `http://localhost:3000`. Read at build time, so rebuild or restart after changing it. |

The values are for this course project only. They are not personal or production credentials.

## Run it locally

Use two terminals, one for each app.

**1. Backend** (http://localhost:3000)

```bash
cd backend
npm install
npm run db:init      # first time only; safe to run again
npm start
```

Check it is up: open http://localhost:3000/health and expect `{"status":"ok","db":"connected"}`.

**2. Frontend** (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and log in with one of the demo accounts below.

## Database initialization

```bash
cd backend
npm run db:init
```

The script checks its configuration first (it exits with code `1` and an error message if a variable is missing or `ORG_ID` is invalid), then creates whatever is missing:

- the organization whose ID is `ORG_ID`
- the two demo accounts, with bcrypt-hashed passwords
- the indexes the app depends on, including a unique username per organization
- sample data: 17 services, 17 clients, and 17 events with 30 registrations

It ends with a summary of what it created and what already existed. Running it again creates no duplicates and never changes or deletes existing data.

To wipe this organization's data and start over:

```bash
npm run db:init -- --reset
```

**This deletes every user, client, event, and service belonging to `ORG_ID`**, then seeds everything again. Other organizations in the same database are not touched.

## Demo accounts

| Role | Username | Password | Can do |
| --- | --- | --- | --- |
| Viewer | `user` | `user` | View the dashboard, clients, events, and services |
| Editor | `admin` | `admin` | Everything a viewer can, plus create, update, and delete records and register clients for events |

Roles are enforced by the backend, not only hidden in the UI: a viewer who calls a create, update, delete, or register endpoint directly (e.g. with curl) gets `403`, and a viewer who types an editor-only URL such as `/clientform` is redirected.

## Build commands

| Command | Where | What it does |
| --- | --- | --- |
| `npm start` | `backend/` | Starts the API with auto-restart on code changes |
| `npm run db:init` | `backend/` | Initializes the database (see above) |
| `npm run dev` | `frontend/` | Development server with hot reload on port 5173 |
| `npm run build` | `frontend/` | Builds the production site into `frontend/dist/` |
| `npm run serve` (or `npm run preview`) | `frontend/` | Serves the production build on port 5173 |

To run the production build locally, stop `npm run dev` first (both use port 5173, the origin the backend allows), then:

```bash
cd frontend
npm run build
npm run serve
```

The final demo runs against this production build, not the dev server.

**Tests:** automated tests (the optional bonus task) were not attempted, so there is no `npm test` command.

## Deployment

Full steps are in [frontend/README.md](frontend/README.md#deployment). In short:

1. **Backend** on a Node host (e.g. Render): root directory `backend`, start command `node app.js`, with the `backend/.env` variables set in the host's settings. Confirm `/health` returns `"db":"connected"`.
2. **Frontend** on a static host (e.g. Netlify): base directory `frontend`, build command `npm run build`, publish directory `frontend/dist`, with `VITE_ROOT_API` set to the deployed backend URL.

**SPA fallback:** the app uses HTML5 history URLs like `/clientdetails/123`, so the host must answer every path with `index.html`. `frontend/public/_redirects` (`/* /index.html 200`) does this on Netlify and Cloudflare Pages and is copied into every build. Other hosts need the equivalent rewrite rule (see the frontend README).

**CORS:** the backend accepts requests only from the single origin in `CORS_ORIGIN`. Locally that is `http://localhost:5173`. On the backend host, set it to the deployed frontend's exact origin (protocol, domain, and port; no trailing slash).

| App | Deployed URL |
| --- | --- |
| Frontend | _TODO: add after deploying_ |
| Backend | _TODO: add after deploying_ |

## Known limitations

- **No automated tests.** Behavior was verified manually (browser, curl, and repeated `db:init` runs).
- **`.env` files are delivered separately** rather than committed, which differs from the course guideline's instruction to commit them.
- **Login tokens are stored in `localStorage`** and last 30 days, with no refresh or server-side revocation. Logging out removes the token from the browser only.
- **Search treats input as a regular expression.** Characters like `(` or `*` in a search box can return no results or an error message.
- **Registration is managed from the client details page.** The event details page lists attendees but does not add or remove them, and updating an event never changes its attendees.
- **Delete rules:** a client registered for any event, an event with attendees, and a service used by an event cannot be deleted until those links are removed.
- **One organization per deployment.** Serving another organization means running another backend instance with a different `ORG_ID`. There is no UI for managing organizations or users; accounts come from `db:init`.
- **The production preview needs port 5173**, because that is the only origin the backend's CORS policy allows locally.

## Credits

This project has been developed over time by students in the CIS 4339 course. The template is based on development by Jeremy Griffith and Edwin Charly (Spring 2023) and Elliot Farmer Garcia, Agatha Molski, and Chris Blanco (Fall 2022). This iteration was improved by Group 8 in CIS 3339, Fall 2026.
