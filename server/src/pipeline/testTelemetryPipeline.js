
const assert = require("assert");
const {
    processTelemetryReading
} = require("./telemetryPipeline");

function runTests() {
    console.log("Starting telemetry pipeline tests...\n");

    // TEST 1: High readings should generate alerts.
    const highReading = {
        deviceId: "DEV001",
        temperature: 65,
        humidity: 85,
        pressure: 20,
        timestamp: new Date().toISOString()
    };

    const highResult = processTelemetryReading(highReading);

    assert.strictEqual(highResult.deviceId, "DEV001");
    assert.ok(highResult.alertCount > 0);
    assert.strictEqual(highResult.status, "alerts_generated");

    console.log("PASS: High readings generate alerts");

    // TEST 2: Normal readings should not generate alerts.
    const normalReading = {
        deviceId: "DEV002",
        temperature: 25,
        humidity: 50,
        pressure: 35,
        timestamp: new Date().toISOString()
    };

    const normalResult = processTelemetryReading(normalReading);

    assert.strictEqual(normalResult.alertCount, 0);
    assert.strictEqual(normalResult.status, "normal");

    console.log("PASS: Normal readings generate no alerts");

    // TEST 3: Invalid telemetry should be rejected.
    const invalidReading = {
        deviceId: "DEV003",
        temperature: "hot",
        humidity: 50,
        pressure: 35,
        timestamp: new Date().toISOString()
    };

    assert.throws(() => {
        processTelemetryReading(invalidReading);
    });

    console.log("PASS: Invalid telemetry is rejected");

    // TEST 4: Missing device ID should be rejected.
    const missingDevice = {
        temperature: 25,
        humidity: 50,
        pressure: 35,
        timestamp: new Date().toISOString()
    };

    assert.throws(() => {
        processTelemetryReading(missingDevice);
    });

    console.log("PASS: Missing device ID is rejected");

    // TEST 5: Alert information should match the device.
    for (const alert of highResult.alerts) {
        assert.strictEqual(alert.deviceId, "DEV001");
        assert.ok(["warning", "critical"].includes(alert.severity));
        assert.ok(alert.createdAt);
    }

    console.log("PASS: Generated alerts contain device and severity details");

    console.log("\nAll telemetry pipeline tests passed.");
}

try {
    runTests();
} catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;
}
