# Data Platform Frontend

This project uses [VueJS 3](https://vuejs.org/) with [Vite](https://vitejs.dev/) and [TailwindCSS](https://tailwindcss.com/).
For form validation [Vuelidate](https://vuelidate-next.netlify.app/) is used.

State management is done via [Pinia](https://pinia.vuejs.org/).

## Project setup

Requires Node.js 20.19+ or 22.12+ (required by Vite 8; developed on Node 24). Install dependencies:

    npm install

### Environment variables

The frontend reads its configuration from `frontend/.env`. This file is **not** committed to git; it is provided separately with the project submission. Place it in the `frontend/` folder.

| Variable | Purpose |
| --- | --- |
| `VITE_ROOT_API` | Base URL of the backend API, e.g. `http://localhost:3000` (no trailing slash) |

`VITE_ROOT_API` is read **at build time**: Vite writes its value into the JavaScript bundle. After changing it, restart `npm run dev` or run `npm run build` again. If it is missing, the browser console shows an error saying so. There is no hard-coded backend URL anywhere in the source.

### Development server

    npm run dev

Opens on http://localhost:5173 with hot reload. The backend must be running, and its `CORS_ORIGIN` must be `http://localhost:5173`.

## Production build

    npm run build

Writes the deployable static site to `frontend/dist/` (`index.html`, hashed JS/CSS in `assets/`, `favicon.ico`, and `_redirects`). The command exits with code `0` on success.

### Serve the production build locally

    npm run serve        # same as: npm run preview

Serves `dist/` at http://localhost:5173, the origin the backend's CORS policy allows. Stop `npm run dev` first, because both use port 5173 (the preview is set to fail rather than silently switch ports, which would make the backend reject its requests). The final demo runs against this production build, not the dev server.

To check the build:

1. Log in as `user` / `user` and as `admin` / `admin`.
2. Open a client, then refresh the page on `/clientdetails/<id>`. It must reload the same page, not show a 404.
3. Open the browser's Network tab and confirm API calls go to `VITE_ROOT_API` and succeed (no CORS errors).

### SPA fallback

The app uses Vue Router's HTML5 history mode, so URLs like `/clientdetails/123` exist only in the browser. A static host must answer every unknown path with `index.html` and let the router take over; otherwise refreshing a nested page returns 404.

- `vite preview` (`npm run serve`) does this automatically.
- `public/_redirects` contains the rule for Netlify and Cloudflare Pages, and is copied into `dist/` by every build:

      /*    /index.html   200

- On other hosts, add the equivalent rewrite: Render static site: **Redirects/Rewrites** → Source `/*`, Destination `/index.html`, Action **Rewrite**. Nginx: `try_files $uri $uri/ /index.html;`.

Assets are referenced from the site root (`base: '/'` in `vite.config.mjs`), so deploy the site at the root of its domain, not in a sub-folder.

## Deployment

The frontend and backend are deployed separately. Deploy the backend first, since the frontend build needs its URL.

1. **Backend**: deploy `backend/` to a Node host (e.g. Render web service: root directory `backend`, build `npm install`, start `node app.js`). Set the same variables as `backend/.env` in the host's environment settings, with `CORS_ORIGIN` set to the deployed **frontend** URL (exact origin, no trailing slash, e.g. `https://data-platform-g8.netlify.app`). Confirm `https://<backend-url>/health` returns `{"status":"ok","db":"connected"}`. MongoDB Atlas must allow connections from the host (Network Access).
2. **Frontend**: deploy `frontend/` as a static site (e.g. Netlify: base directory `frontend`, build command `npm run build`, publish directory `frontend/dist`). Set `VITE_ROOT_API` to the deployed **backend** URL in the host's environment variables. A value set there is used at build time; a `frontend/.env` is not needed on the host.
3. **Verify** the deployed site with the same three checks as above.

Deployed URLs used for grading:

| App | URL |
| --- | --- |
| Frontend | _TODO: add after deploying_ |
| Backend | _TODO: add after deploying_ |

### Troubleshooting

- **Login does nothing / "Unable to reach the server"**: check that the backend is running and that `VITE_ROOT_API` points at it. If the Network tab shows a CORS error, the backend's `CORS_ORIGIN` doesn't exactly match the frontend's origin (protocol, domain, and port must all match).
- **404 after refreshing a page on the host**: the SPA fallback rule isn't active; see above.
- **`npm run serve` says port 5173 is in use**: stop `npm run dev`.
