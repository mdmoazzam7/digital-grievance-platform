const positive = (key, fallback, max) => {
  const value = Number(process.env[key] || fallback);
  if (!(value > 0 && value <= max)) throw new Error(`${key} must be above 0 and at most ${max}`);
  return value;
};

module.exports = {
  stepHours: positive('ESCALATION_STEP_HOURS', 24, 8760),
  checkMinutes: positive('ESCALATION_CHECK_MINUTES', 15, 1440),
};
