
const assert = require("assert");

const {
    evaluateTelemetry
} = require("../rules/ruleEvaluator");

const {
    generateAlerts
} = require("./alertService");

// Simulated incoming sensor reading.
const reading = {
    deviceId: "DEV001",
    temperature: 65,
    humidity: 85,
    pressure: 20,
    timestamp: new Date().toISOString()
};

// STEP 1: Evaluate the reading against configured rules.
const evaluation = evaluateTelemetry(reading);

console.log("Rule evaluation completed.");
console.log("Triggered rules:", evaluation.triggeredCount);

// STEP 2: Convert triggered rules into alerts.
const alerts = generateAlerts(evaluation);

console.log("Alerts generated:", alerts.length);

// STEP 3: Verify alert count.
assert.strictEqual(
    alerts.length,
    evaluation.triggeredCount
);

// STEP 4: Verify device ID.
alerts.forEach((alert) => {
    assert.strictEqual(alert.deviceId, reading.deviceId);
});

// STEP 5: Verify severity values.
alerts.forEach((alert) => {
    assert.ok(
        ["warning", "critical"].includes(alert.severity)
    );
});

// STEP 6: Verify timestamps.
alerts.forEach((alert) => {
    assert.ok(Date.parse(alert.createdAt));
    assert.strictEqual(
        alert.telemetryTimestamp,
        reading.timestamp
    );
});

console.log("Device details verified.");
console.log("Alert severity verified.");
console.log("Alert timestamps verified.");

console.log("\nEnd-to-end telemetry alert integration passed!");
console.log(JSON.stringify(alerts, null, 2));
