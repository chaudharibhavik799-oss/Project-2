
const assert = require("assert");
const { processTelemetryReading } = require("./telemetryPipeline");

const highReading = {
    deviceId: "DEV001",
    temperature: 65,
    humidity: 85,
    pressure: 20,
    timestamp: new Date().toISOString()
};

const result = processTelemetryReading(highReading);

assert.strictEqual(result.deviceId, "DEV001");
assert.strictEqual(result.alertSummary.totalAlerts, result.alertCount);

assert.strictEqual(
    result.alertSummary.warningCount +
    result.alertSummary.criticalCount,
    result.alertCount
);

assert.strictEqual(
    result.alertSummary.deviceCounts.DEV001,
    result.alertCount
);

console.log("High-reading alert summary test passed!");

const normalReading = {
    deviceId: "DEV002",
    temperature: 25,
    humidity: 50,
    pressure: 35,
    timestamp: new Date().toISOString()
};

const normalResult = processTelemetryReading(normalReading);

assert.strictEqual(normalResult.alertCount, 0);
assert.strictEqual(normalResult.alertSummary.totalAlerts, 0);
assert.strictEqual(normalResult.alertSummary.warningCount, 0);
assert.strictEqual(normalResult.alertSummary.criticalCount, 0);

console.log("Normal-reading alert summary test passed!");
console.log("All alert summary integration tests passed!");
