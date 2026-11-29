
const assert = require("assert");

const {
    evaluateRule,
    evaluateTelemetry
} = require("./ruleEvaluator");

const { loadRules } = require("./ruleEngine");

// Sample warning rule.
const warningRule = {
    id: "WARN001",
    name: "High Temperature Warning",
    metric: "temperature",
    operator: ">",
    threshold: 40,
    severity: "warning",
    enabled: true
};

// Sample critical rule.
const criticalRule = {
    id: "CRIT001",
    name: "Critical Temperature Alert",
    metric: "temperature",
    operator: ">",
    threshold: 60,
    severity: "critical",
    enabled: true
};

// Sample telemetry reading.
const reading = {
    deviceId: "DEV001",
    temperature: 65,
    humidity: 85,
    pressure: 20,
    timestamp: new Date().toISOString()
};

// TEST 1: Warning rule triggers.
const warningResult = evaluateRule(
    reading,
    warningRule
);

assert.strictEqual(warningResult.triggered, true);
assert.strictEqual(warningResult.severity, "warning");

console.log("Warning severity test passed!");

// TEST 2: Critical rule triggers.
const criticalResult = evaluateRule(
    reading,
    criticalRule
);

assert.strictEqual(criticalResult.triggered, true);
assert.strictEqual(criticalResult.severity, "critical");

console.log("Critical severity test passed!");

// TEST 3: Warning rule does not trigger below threshold.
const normalReading = {
    deviceId: "DEV002",
    temperature: 25,
    humidity: 50,
    pressure: 35,
    timestamp: new Date().toISOString()
};

const normalResult = evaluateRule(
    normalReading,
    warningRule
);

assert.strictEqual(normalResult.triggered, false);

console.log("Normal severity test passed!");

// TEST 4: Evaluate all configured rules.
const configuredRules = loadRules();

const multipleResult = evaluateTelemetry(
    reading,
    configuredRules
);

assert.strictEqual(
    multipleResult.triggeredCount,
    4
);

console.log("Multiple rule severity test passed!");

// TEST 5: Check warning count.
assert.strictEqual(
    multipleResult.severitySummary.warning,
    3
);

console.log("Warning count test passed!");

// TEST 6: Check critical count.
assert.strictEqual(
    multipleResult.severitySummary.critical,
    1
);

console.log("Critical count test passed!");

// TEST 7: Check warning rules are separated.
assert.strictEqual(
    multipleResult.warningRules.length,
    3
);

console.log("Warning classification test passed!");

// TEST 8: Check critical rules are separated.
assert.strictEqual(
    multipleResult.criticalRules.length,
    1
);

console.log("Critical classification test passed!");

// TEST 9: Normal telemetry should not trigger any rules.
const normalMultipleResult = evaluateTelemetry(
    normalReading,
    configuredRules
);

assert.strictEqual(
    normalMultipleResult.triggeredCount,
    0
);

assert.strictEqual(
    normalMultipleResult.severitySummary.warning,
    0
);

assert.strictEqual(
    normalMultipleResult.severitySummary.critical,
    0
);

console.log("No alert severity test passed!");

// TEST 10: Disabled critical rule must not trigger.
const disabledCriticalRule = {
    ...criticalRule,
    enabled: false
};

const disabledResult = evaluateRule(
    reading,
    disabledCriticalRule
);

assert.strictEqual(disabledResult.triggered, false);
assert.strictEqual(disabledResult.severity, "critical");

console.log("Disabled critical rule test passed!");

// TEST 11: Custom warning and critical rules.
const customRules = [
    {
        id: "CUSTOM001",
        name: "Custom Warning",
        metric: "temperature",
        operator: ">",
        threshold: 30,
        severity: "warning",
        enabled: true
    },
    {
        id: "CUSTOM002",
        name: "Custom Critical",
        metric: "temperature",
        operator: ">",
        threshold: 50,
        severity: "critical",
        enabled: true
    }
];

const customResult = evaluateTelemetry(
    reading,
    customRules
);

assert.strictEqual(customResult.triggeredCount, 2);
assert.strictEqual(customResult.severitySummary.warning, 1);
assert.strictEqual(customResult.severitySummary.critical, 1);

console.log("Custom severity configuration test passed!");

console.log("\nAll severity evaluation tests passed!");
