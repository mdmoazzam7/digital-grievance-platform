const ROLES = ['user', 'admin'];
const CATEGORIES = ['Education', 'Healthcare', 'Electricity', 'Water Supply',
  'Roads and Transportation', 'Municipal Services', 'Public Safety'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

// Allowed next statuses; anything not listed is rejected.
const STATUS_TRANSITIONS = Object.freeze({
  Submitted: ['Under Review', 'Assigned', 'Rejected', 'Escalated'],
  'Under Review': ['Assigned', 'Rejected', 'Escalated'],
  Assigned: ['In Progress', 'Rejected', 'Escalated'],
  'In Progress': ['Assigned', 'Resolved', 'Rejected', 'Escalated'], // Assigned: moved to another department
  Escalated: ['Assigned', 'In Progress', 'Resolved', 'Rejected'],
  Resolved: [],
  Rejected: [],
});
const STATUSES = Object.keys(STATUS_TRANSITIONS);

module.exports = { ROLES, CATEGORIES, PRIORITIES, STATUSES, STATUS_TRANSITIONS };
