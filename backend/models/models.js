// This file contains the data models of the collections in the MongoDB database

//Import functionalities
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// collection for org
const orgDataSchema = new Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    name: {
      type: String,
      required: true
    }
  },
  {
    collection: 'org'
  }
);

// collection for app users
const userDataSchema = new Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    username: {
      type: String,
      required: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true
    },
    org: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'org'
    }
  },
  {
    collection: 'users'
  }
);

// collection for clients
const clientDataSchema = new Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId()
    },
    firstName: {
      type: String,
      required: true
    },
    middleName: {
      type: String
    },
    lastName: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    phoneNumber: {
      primary: {
        type: String,
        required: true
      },
      alternate: {
        type: String
      }
    },
    address: {
      line1: {
        type: String
      },
      line2: {
        type: String
      },
      city: {
        type: String,
        required: true
      },
      county: {
        type: String
      },
      zip: {
        type: String
      }
    },
    orgs: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'org' }],
      required: true,
      validate: [(org) => org.length > 0, 'needs at least one org']
    }
  },
  {
    collection: 'clients'
  }
);

// collection for events
const eventDataSchema = new Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId()
    },
    org: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'services'
      }
    ],
    date: {
      type: Date,
      required: true
    },
    address: {
      line1: {
        type: String
      },
      line2: {
        type: String
      },
      city: {
        type: String
      },
      county: {
        type: String
      },
      zip: {
        type: String
      }
    },
    description: {
      type: String
    },
    attendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'clients'
      }
    ]
  },
  {
    collection: 'events'
  }
);

// collection for services
const serviceDataSchema = new Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId()
    },
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    status: {
      type: String
    },
    org: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'org'
    }
  },
  {
    collection: 'services'
  }
);

// Task D1: indexes the implementation depends on (created by `npm run db:init`).
// Login looks a user up by username within an org, so that pair must be unique.
userDataSchema.index({ username: 1, org: 1 }, { unique: true });
// Every client/event/service query is scoped by org (withOrg helper, Task S1).
clientDataSchema.index({ orgs: 1 });
eventDataSchema.index({ org: 1, date: -1 });
// Registration checks and "events for this client" look up by attendee.
eventDataSchema.index({ attendees: 1 });
serviceDataSchema.index({ org: 1, name: 1 });

// create models from mongoose schemas
const clients = mongoose.model('clients', clientDataSchema);
const users = mongoose.model('users', userDataSchema);
const orgs = mongoose.model('org', orgDataSchema);
const events = mongoose.model('events', eventDataSchema);
const services = mongoose.model('services', serviceDataSchema);

// package the models in an object to export
module.exports = { clients, orgs, events, users, services };
