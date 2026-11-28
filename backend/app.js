// This is the main file for the backend

// import functionalities
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');

const cors = require('cors');
// allow using a .env file
require('dotenv').config(); //require the dotenv

// creates a new instance of express application
const app = express();

// Task S1: Lock CORS down to the single origin configured in the environment
app.use(
  cors({
    origin: process.env.CORS_ORIGIN
  })
);

// suppress mongoose warning to prepare for new version
mongoose.set('strictQuery', false);

// sets up mongoose for the mongoDB connection
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('Database connection Success!');
  })
  .catch((err) => {
    console.error('Mongo Connection Error', err);
  });

// declare port number for the api
const PORT = process.env.PORT || 3000;

// setup and access request body
app.use(express.json());
app.use(morgan('dev'));

// Task B2: Health check endpoint
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({ status: 'ok', db: dbStatus });
});

// setup middle ware for routes
app.use('/clients', require('./routes/clients'));
app.use('/events', require('./routes/events'));
app.use('/org', require('./routes/org'));
app.use('/services', require('./routes/services'));
app.use('/users', require('./routes/users'));

// Task B2: Unknown routes get the same JSON error shape instead of Express's HTML page
app.use(function (req, res) {
  res.status(404).json({ error: 'Route not found' });
});

// Task B2: Map an error to a status code and a client-safe message.
// Messages are written here, never copied from Mongo, so no internals leak.
function toClientError(err) {
  // Mongoose schema validation (e.g. a required field is missing)
  if (err.name === 'ValidationError') {
    const fields = Object.keys(err.errors || {}).join(', ');
    return { status: 400, message: fields ? `Invalid or missing field(s): ${fields}` : 'Validation failed' };
  }
  // Malformed ObjectId or wrong type, e.g. GET /clients/id/abc
  if (err.name === 'CastError') {
    return { status: 400, message: `Invalid value for ${err.path === '_id' ? 'id' : err.path}` };
  }
  // Unique index violation
  if (err.code === 11000) {
    return { status: 400, message: 'A record with that value already exists' };
  }
  // Request body is not valid JSON (thrown by express.json())
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'Request body must be valid JSON' };
  }
  // Errors a route created on purpose with a 4xx status keep their own message
  const status = err.statusCode || err.status;
  if (status >= 400 && status < 500) {
    return { status, message: err.message || 'Bad request' };
  }
  // Anything else is unexpected: generic message only
  return { status: 500, message: 'An unexpected error occurred' };
}

// Task B2: Centralized error-handling middleware, registered after all routes
// (and BEFORE app.listen)
app.use(function (err, req, res, next) {
  const { status, message } = toClientError(err);

  // Log the raw error internally for debugging, but never expose it to the client
  if (status >= 500) {
    console.error(err.stack || err.message);
  }

  // Return the required JSON shape without stack traces or Mongo objects
  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});