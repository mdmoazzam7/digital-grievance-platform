require('../config/env');
const Grievance = require('../models/Grievance');
const ApiError = require('../utils/ApiError');
const { stepHours, checkMinutes } = require('../config/escalation');

const MAX_LEVEL = 3;
const CLOSED = ['Resolved', 'Rejected'];

// The reason is kept out of the activity timeline, which citizens can see.
const apply = (g, { level, reason, isAutomatic = false, by }) => {
  g.escalations.push({ level, reason, isAutomatic, by });
  g.activity.push({ action: `Escalated to Level ${level}`, fromStatus: g.status, toStatus: 'Escalated', by });
  g.escalationLevel = level;
  g.status = 'Escalated';
  return g.save();
};

exports.escalate = (g, { level = g.escalationLevel + 1, reason }, adminId) => {
  if (CLOSED.includes(g.status)) throw new ApiError(409, `A ${g.status} grievance cannot be escalated`);
  if (g.escalationLevel >= MAX_LEVEL) throw new ApiError(409, 'Already at the highest escalation level');
  if (level <= g.escalationLevel) throw new ApiError(409, `Level must be above ${g.escalationLevel}`);
  return apply(g, { level, reason, by: adminId });
};

exports.runAutoEscalation = async (now = new Date()) => {
  const due = await Grievance.find({
    status: { $nin: CLOSED }, dueAt: { $lt: now }, escalationLevel: { $lt: MAX_LEVEL },
  }).select('_id');

  let escalated = 0;
  for (const { _id } of due) {
    try {
      // Re-read with the same conditions, in case it was closed in the meantime.
      const g = await Grievance.findOne({ _id, status: { $nin: CLOSED }, dueAt: { $lt: now } });
      if (!g) continue;
      const level = Math.min(MAX_LEVEL, 1 + Math.floor((now - g.dueAt) / (stepHours * 3600000)));
      if (level <= g.escalationLevel) continue;
      await apply(g, { level, reason: 'Resolution deadline exceeded', isAutomatic: true });
      escalated += 1;
    } catch (error) {
      // A grievance edited at the same moment is picked up on the next run.
      if (error.name !== 'VersionError') console.error(`Escalation failed for ${_id}:`, error.message);
    }
  }
  return escalated;
};

exports.startScheduler = () => {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const count = await exports.runAutoEscalation();
      if (count) console.log(`Auto-escalated ${count} grievance(s)`);
    } catch (error) {
      console.error('Escalation check failed:', error.message);
    } finally {
      running = false;
    }
  };
  tick();
  const timer = setInterval(tick, checkMinutes * 60000);
  return () => clearInterval(timer);
};
