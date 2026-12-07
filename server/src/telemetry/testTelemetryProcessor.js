
const assert = require("assert");
const processTelemetry = require("./telemetryProcessor");

console.log("Starting telemetry processor tests...\n");

// Test 1: Valid telemetry
const validReading = {
    deviceId: "DEV001",
    temperature: 30,
    humidity: 55,
    pressure: 35,
    timestamp: new Date().toISOString()
};

const result = processTelemetry(validReading);

assert.strictEqual(result.deviceId, "DEV001");
assert.strictEqual(result.temperature, 30);
assert.strictEqual(result.humidity, 55);
assert.strictEqual(result.pressure, 35);

console.log("PASS: Valid telemetry is processed");

// Test 2: Missing device ID
assert.throws(() => {
    processTelemetry({
        temperature: 30,
        humidity: 55,
        pressure: 35,
        timestamp: new Date().toISOString()
    });
});

console.log("PASS: Missing device ID rejected");

// Test 3: Invalid temperature
assert.throws(() => {
    processTelemetry({
        ...validReading,
        temperature: "hot"
    });
});

console.log("PASS: Invalid temperature rejected");

// Test 4: Invalid humidity
assert.throws(() => {
    processTelemetry({
        ...validReading,
        humidity: NaN
    });
});

console.log("PASS: Invalid humidity rejected");

// Test 5: Invalid pressure
assert.throws(() => {
    processTelemetry({
        ...validReading,
        pressure: Infinity
    });
});

console.log("PASS: Invalid pressure rejected");

// Test 6: Invalid timestamp
assert.throws(() => {
    processTelemetry({
        ...validReading,
        timestamp: "invalid-date"
    });
});

console.log("PASS: Invalid timestamp rejected");

// Test 7: Null input
assert.throws(() => {
    processTelemetry(null);
});

console.log("PASS: Null input rejected");

console.log("\nAll telemetry processor tests passed.");
