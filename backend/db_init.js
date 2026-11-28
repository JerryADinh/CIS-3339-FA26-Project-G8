// Task D1: automated, idempotent database initialization.
//
//   npm run db:init              create whatever is missing; never deletes data
//   npm run db:init -- --reset   FIRST delete this org's users, clients, events,
//                                and services (ORG_ID only), then re-seed
//
// Exits with code 0 on success and 1 on bad configuration or any failure.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { orgs, users, clients, events, services } = require('./models/models');
const seed = require('./seedData');

const RESET = process.argv.includes('--reset');

// Hide the password part of a connection string before printing it
function maskMongoUrl(url) {
  return url.replace(/\/\/([^:/@]+):([^@]+)@/, '//$1:****@');
}

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

// 1. Validate configuration before touching the database
function checkConfig() {
  const requiredEnvVars = [
    'MONGO_URL', 'ORG_ID',
    'SEED_VIEWER_USERNAME', 'SEED_VIEWER_PASSWORD',
    'SEED_EDITOR_USERNAME', 'SEED_EDITOR_PASSWORD'
  ];
  const missing = requiredEnvVars.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    fail(`Missing required environment variable(s): ${missing.join(', ')} (set them in backend/.env)`);
  }
  if (!/^[0-9a-fA-F]{24}$/.test(process.env.ORG_ID)) {
    fail('ORG_ID must be a 24-character hex MongoDB ObjectId.');
  }
  if (process.env.SEED_VIEWER_USERNAME === process.env.SEED_EDITOR_USERNAME) {
    fail('SEED_VIEWER_USERNAME and SEED_EDITOR_USERNAME must be different.');
  }

  console.log('Configuration:');
  console.log(`  MONGO_URL  ${maskMongoUrl(process.env.MONGO_URL)}`);
  console.log(`  ORG_ID     ${process.env.ORG_ID}`);
  console.log(`  viewer     ${process.env.SEED_VIEWER_USERNAME}`);
  console.log(`  editor     ${process.env.SEED_EDITOR_USERNAME}`);
  console.log(`  mode       ${RESET ? 'RESET (delete this org\'s data, then seed)' : 'normal (create missing data only)'}`);
}

// Optional --reset: only removes documents belonging to ORG_ID, because one
// database is shared by several organizations.
async function resetOrgData(orgId) {
  console.log('\n--reset: deleting this organization\'s data...');
  const results = await Promise.all([
    events.deleteMany({ org: orgId }),
    services.deleteMany({ org: orgId }),
    clients.deleteMany({ orgs: orgId }),
    users.deleteMany({ org: orgId })
  ]);
  ['events', 'services', 'clients', 'users'].forEach((name, i) => {
    console.log(`  deleted ${results[i].deletedCount} ${name}`);
  });
}

// Build the indexes declared in models.js (createIndexes never drops anything)
async function ensureIndexes() {
  try {
    await Promise.all([users, clients, events, services].map((model) => model.createIndexes()));
    console.log('Indexes are in place.');
  } catch (error) {
    if (error.code === 11000) {
      fail('Could not create the unique users index: two users in the same org share a username. '
        + 'Remove the duplicate user, or run `npm run db:init -- --reset`.');
    }
    throw error;
  }
}

async function initializeDatabase() {
  console.log('Starting database initialization...');
  checkConfig();

  try {
    // 2. Connect to MongoDB
    mongoose.set('strictQuery', false);
    await mongoose.connect(process.env.MONGO_URL, { autoIndex: false });
    console.log('\nConnected to MongoDB.');

    const orgId = process.env.ORG_ID;

    if (RESET) {
      await resetOrgData(orgId);
    }

    // 3. Seed Organization (Idempotent)
    let org = await orgs.findById(orgId);
    if (!org) {
      org = await orgs.create({ _id: orgId, name: 'Community Health Hub' });
      console.log(`Created Organization: ${org.name}`);
    } else {
      console.log(`Organization already exists: ${org.name}`);
    }

    // 4. Seed Users (Idempotent, passwords hashed with bcrypt)
    const seedUsers = [
      {
        username: process.env.SEED_VIEWER_USERNAME,
        password: process.env.SEED_VIEWER_PASSWORD,
        role: 'viewer'
      },
      {
        username: process.env.SEED_EDITOR_USERNAME,
        password: process.env.SEED_EDITOR_PASSWORD,
        role: 'editor'
      }
    ];

    for (const u of seedUsers) {
      const existingUser = await users.findOne({ username: u.username, org: orgId });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(u.password, 10);
        await users.create({
          _id: new mongoose.Types.ObjectId(),
          username: u.username,
          password: hashedPassword,
          role: u.role,
          org: orgId
        });
        console.log(`Created ${u.role} user: ${u.username}`);
      } else {
        console.log(`User already exists: ${u.username}`);
      }
    }

    // Indexes go after the users exist so a duplicate username is reported clearly
    await ensureIndexes();

    // Counters for the end-of-run summary
    const summary = {
      services: { created: 0, existing: 0 },
      clients: { created: 0, existing: 0 },
      events: { created: 0, existing: 0 }
    };

    // 5. Seed Services (Idempotent: matched by name within the org)
    const serviceIdByName = {};
    for (const s of seed.services) {
      let service = await services.findOne({ name: s.name, org: orgId });
      if (!service) {
        service = await services.create({ ...s, org: orgId });
        summary.services.created++;
      } else {
        summary.services.existing++;
      }
      serviceIdByName[s.name] = service._id;
    }

    // 6. Seed Clients (Idempotent: matched by email within the org)
    const clientIdByEmail = {};
    for (const c of seed.clients) {
      let client = await clients.findOne({ email: c.email, orgs: orgId });
      if (!client) {
        client = await clients.create({ ...c, orgs: [orgId] });
        summary.clients.created++;
      } else {
        summary.clients.existing++;
      }
      clientIdByEmail[c.email] = client._id;
    }

    // 7. Seed Events & Registrations (Idempotent: matched by name within the org)
    // Existing events are left untouched, so registrations changed in the app are kept.
    let registrations = 0;
    for (const e of seed.events) {
      const existing = await events.findOne({ name: e.name, org: orgId });
      if (existing) {
        summary.events.existing++;
        continue;
      }
      const date = new Date();
      date.setDate(date.getDate() + e.daysFromToday);
      const attendees = e.attendees.map((email) => clientIdByEmail[email]);
      await events.create({
        name: e.name,
        date,
        services: e.services.map((name) => serviceIdByName[name]),
        attendees, // B1: at least one event ships with a registration
        org: orgId
      });
      summary.events.created++;
      registrations += attendees.length;
    }

    console.log('\nSummary:');
    for (const [name, counts] of Object.entries(summary)) {
      console.log(`  ${name.padEnd(9)} created: ${counts.created}, already existed: ${counts.existing}`);
    }
    console.log(`  registrations created: ${registrations}`);

    console.log('\nDatabase initialization complete! You can now log in with the seeded accounts.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    // Print only the message: no stack trace or raw Mongo error object
    console.error('\nDatabase initialization failed:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
