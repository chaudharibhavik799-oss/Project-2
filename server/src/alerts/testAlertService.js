
const assert = require("assert");

const { generateAlerts } = require("./alertService");

const timestamp = "2026-12-06T14:00:00.000Z";

// Sample Rule Engine evaluation result.
const evaluation = {
    deviceId: "DEV001",
    timestamp: timestamp,
    totalRules: 3,
    triggeredCount: 2,

    triggeredRules: [
        {
            ruleId: "RULE001",
            ruleName: "High Temperature Warning",
            deviceId: "DEV001",
            metric: "temperature",
            actualValue: 50,
            operator: ">",
            threshold: 40,
            severity: "warning",
            triggered: true
        },
        {
            ruleId: "RULE002",
            ruleName: "Critical Temperature Alert",
            deviceId: "DEV001",
            metric: "temperature",
            actualValue: 65,
            operator: ">",
            threshold: 60,
            severity: "critical",
            triggered: true
        }
    ]
};

// TEST 1: Generate alerts.
const alerts = generateAlerts(evaluation);

assert.strictEqual(alerts.length, 2);
console.log("Alert generation test passed!");

// TEST 2: Check device information.
assert.strictEqual(alerts[0].deviceId, "DEV001");
console.log("Device information test passed!");

// TEST 3: Check rule information.
assert.strictEqual(alerts[0].ruleId, "RULE001");
assert.strictEqual(alerts[0].ruleName, "High Temperature Warning");
console.log("Rule information test passed!");

// TEST 4: Check warning severity.
assert.strictEqual(alerts[0].severity, "warning");
console.log("Warning alert test passed!");

// TEST 5: Check critical severity.
assert.strictEqual(alerts[1].severity, "critical");
console.log("Critical alert test passed!");

// TEST 6: Check sensor values and threshold.
assert.strictEqual(alerts[0].actualValue, 50);
assert.strictEqual(alerts[0].operator, ">");
assert.strictEqual(alerts[0].threshold, 40);
console.log("Sensor threshold details test passed!");

// TEST 7: Check telemetry timestamp.
assert.strictEqual(alerts[0].telemetryTimestamp, timestamp);
console.log("Telemetry timestamp test passed!");

// TEST 8: Check alert creation timestamp.
assert.ok(!Number.isNaN(Date.parse(alerts[0].createdAt)));
console.log("Alert creation timestamp test passed!");

// TEST 9: No triggered rules should produce no alerts.
const noAlertEvaluation = {
    deviceId: "DEV002",
    timestamp: timestamp,
    triggeredRules: []
};

assert.deepStrictEqual(generateAlerts(noAlertEvaluation), []);
console.log("No triggered rules test passed!");

// TEST 10: Invalid evaluation must fail.
assert.throws(() => {
    generateAlerts(null);
}, /valid evaluation result/);

console.log("Invalid evaluation test passed!");

// TEST 11: Missing device ID must fail.
assert.throws(() => {
    generateAlerts({
        deviceId: "",
        triggeredRules: []
    });
}, /valid device ID/);

console.log("Invalid device test passed!");

// TEST 12: Invalid severity must fail.
assert.throws(() => {
    generateAlerts({
        deviceId: "DEV003",
        triggeredRules: [
            {
                ruleId: "RULE003",
                ruleName: "Invalid severity test",
                severity: "normal",
                triggered: true
            }
        ]
    });
}, /Invalid alert severity/);

console.log("Invalid severity test passed!");

console.log("\nAll alert service tests passed!");
