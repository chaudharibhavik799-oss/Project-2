
const assert = require("assert");
const { summarizeAlerts } = require("./alertSummary");

const alerts = [
    { deviceId: "DEV001", severity: "warning" },
    { deviceId: "DEV001", severity: "critical" },
    { deviceId: "DEV002", severity: "warning" }
];

const summary = summarizeAlerts(alerts);

assert.strictEqual(summary.totalAlerts, 3);
assert.strictEqual(summary.warningCount, 2);
assert.strictEqual(summary.criticalCount, 1);
assert.strictEqual(summary.deviceCounts.DEV001, 2);
assert.strictEqual(summary.deviceCounts.DEV002, 1);

const emptySummary = summarizeAlerts([]);

assert.strictEqual(emptySummary.totalAlerts, 0);
assert.strictEqual(emptySummary.warningCount, 0);
assert.strictEqual(emptySummary.criticalCount, 0);

assert.throws(
    () => summarizeAlerts("invalid"),
    /Alerts must be provided as an array/
);

assert.throws(
    () => summarizeAlerts([{ deviceId: "DEV001", severity: "unknown" }]),
    /Invalid alert severity/
);

console.log("All alert summary tests passed!");
