// Hours allowed to resolve a grievance, by priority. Override with DEADLINE_HOURS_<PRIORITY>.
const DEFAULTS = { Low: 168, Medium: 120, High: 72, Critical: 24 };

module.exports = Object.fromEntries(Object.entries(DEFAULTS).map(([priority, fallback]) => {
  const key = `DEADLINE_HOURS_${priority.toUpperCase()}`;
  const hours = Number(process.env[key] || fallback);
  if (!(hours > 0)) throw new Error(`${key} must be a positive number`);
  return [priority, hours];
}));
