# Backend

This implementation is for NodeJS based on [Express](https://expressjs.com/) and [MongoDB](https://www.mongodb.com/) and uses [mongoose](https://mongoosejs.com/) as the ODM.

## Project setup

Install all dependencies.

    npm install

### Environment variables

The backend reads its configuration from `backend/.env`. This file is **not** committed to git; it is provided separately with the project submission. Place it in the `backend/` folder before running anything.

| Variable | Purpose |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `PORT` | Port the API listens on (e.g. `3000`) |
| `ORG_ID` | ObjectId of the organization this backend instance serves |
| `JWT_SECRET` | Secret used to sign and verify login tokens |
| `CORS_ORIGIN` | The one frontend origin allowed to call the API (`http://localhost:5173` for local use) |
| `SEED_VIEWER_USERNAME` / `SEED_VIEWER_PASSWORD` | Demo viewer account created by `db:init` (`user` / `user`) |
| `SEED_EDITOR_USERNAME` / `SEED_EDITOR_PASSWORD` | Demo editor account created by `db:init` (`admin` / `admin`) |

### Initialize the database

Run once against an empty (or existing) database:

    npm run db:init

The script:

1. Checks that every required variable is set and that `ORG_ID` is a valid ObjectId. It prints the configuration it will use (the database password is masked) and exits with code `1` if anything is wrong.
2. Creates the organization whose `_id` is `ORG_ID`.
3. Creates the demo accounts, with passwords hashed using bcrypt (no plaintext passwords are ever stored):

   | Role | Username | Password |
   | --- | --- | --- |
   | Viewer | `user` | `user` |
   | Editor | `admin` | `admin` |

4. Creates the indexes defined in `models/models.js`, including a unique index on `users` (`username` + `org`).
5. Creates the sample data from `seedData.js`: 17 services, 17 clients, and 17 events, with 30 event registrations.
6. Prints a summary of what was created and what already existed.

It is safe to run again: records are matched by name (services, events), email (clients), or username (users) within the organization, and only missing ones are created. Existing data is never changed or deleted, so registrations made in the app are kept.

#### Resetting to a clean slate

    npm run db:init -- --reset

**This deletes data.** With `--reset`, the script first deletes every user, client, event, and service that belongs to `ORG_ID`, then seeds everything again. Data belonging to other organizations in the same database is not touched. Without the flag, nothing is ever deleted.

### Compiles and hot-reloads for development

To start up the backend for development run:

    npm start

Check that it is running and connected to MongoDB:

    curl http://localhost:3000/health
    # {"status":"ok","db":"connected"}

## Postman Documentation

More details about the API endpoints can be be found at <https://documenter.getpostman.com/view/25012176/2s9Y5Zv1xz>
