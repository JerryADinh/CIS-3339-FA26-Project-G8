const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// Task S1: requireAuth - Rejects with 401 if there is no valid JWT
const requireAuth = function (req, res, next) {
  const token = req.header('Authorization') && req.header('Authorization').split(' ')[1];

  // Task B2: same { error } JSON shape as every other error response
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Contains userId, name, role, orgId
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Task S1: requireRole - Rejects with 403 if the user does not have the specified role
const requireRole = function (requiredRole) {
  return function (req, res, next) {
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ error: 'Forbidden: insufficient privileges' });
    }
    next();
  };
};

// Task S1: withOrg - Merges { org: req.user.orgId } or { orgs: req.user.orgId } into a query filter
const withOrg = function (filter, req, collectionType = 'standard') {
  // Determine if the schema uses 'orgs' (array) or 'org' (single string)
  const orgField = collectionType === 'clients' ? 'orgs' : 'org';
  
  // Cast to a real ObjectId: find() would cast a string itself, but aggregate()
  // pipelines do not, so a string orgId silently matches nothing there.
  const orgId = mongoose.isValidObjectId(req.user.orgId)
    ? new mongoose.Types.ObjectId(req.user.orgId)
    : req.user.orgId;

  return {
    ...filter,
    [orgField]: orgId // Matches the orgId inside the JWT
  };
};

// Task S1: the org must only ever come from the JWT, never from the request body.
// Remove fields a client must not be able to set on update: _id, org/orgs (which
// would move the record to another organization), and any extra fields given.
// Events also drop `attendees`, so registrations only change via the B1
// register/deregister routes, which verify both records belong to the org.
const stripProtectedFields = function (body, extraFields = []) {
  const copy = { ...(body || {}) };
  for (const field of ['_id', 'org', 'orgs', ...extraFields]) {
    delete copy[field];
  }
  return copy;
};

module.exports = {
  requireAuth,
  requireRole,
  withOrg,
  stripProtectedFields
};