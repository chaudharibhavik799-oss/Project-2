
const assert = require("assert");

const generateTelemetry = require("../simulator/generateTelemetry");
const devices = require("../simulator/deviceConfig");

const {
    processTelemetryReading
} = require("./telemetryPipeline");

function testSimulatorPipeline() {
    console.log("Starting simulator pipeline tests...\n");

    // Test 1: Check device configuration.
    assert.ok(Array.isArray(devices));
    assert.ok(devices.length > 0);

    console.log("PASS: Device configuration loaded");

    // Test 2: Generate and process telemetry for each device.
    const results = devices.map((deviceId) => {
        const reading = generateTelemetry(deviceId);

        assert.strictEqual(reading.deviceId, deviceId);

        const result = processTelemetryReading(reading);

        assert.strictEqual(result.deviceId, deviceId);
        assert.ok(result.reading.timestamp);
        assert.ok(Array.isArray(result.alerts));
        assert.strictEqual(
            result.alertCount,
            result.alerts.length
        );

        return result;
    });

    console.log("PASS: Telemetry generated for all devices");

    // Test 3: Check all processed results.
    results.forEach((result) => {
        assert.ok(
            ["normal", "alerts_generated"].includes(result.status)
        );

        assert.strictEqual(
            result.alertCount,
            result.evaluation.triggeredCount
        );
    });

    console.log("PASS: All readings passed through the pipeline");

    // Test 4: Check alert severity.
    results.forEach((result) => {
        result.alerts.forEach((alert) => {
            assert.ok(
                ["warning", "critical"].includes(alert.severity)
            );

            assert.ok(alert.deviceId);
            assert.ok(alert.ruleId);
            assert.ok(alert.createdAt);
        });
    });

    console.log("PASS: Generated alerts contain valid details");

    // Display summary.
    const totalReadings = results.length;

    const totalAlerts = results.reduce(
        (sum, result) => sum + result.alertCount,
        0
    );

    console.log("\nTEST SUMMARY");
    console.log("Devices tested:", totalReadings);
    console.log("Total alerts:", totalAlerts);

    console.log("\nAll simulator pipeline tests passed.");
}

try {
    testSimulatorPipeline();
} catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;
}
