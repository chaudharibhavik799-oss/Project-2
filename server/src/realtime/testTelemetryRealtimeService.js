
const assert = require("assert");

const {
    processAndEmitTelemetry
} = require("./telemetryRealtimeService");

function createMockIO() {
    const events = [];

    return {
        events,

        emit(eventName, alert) {
            events.push({ eventName, alert });
        }
    };
}

function runTests() {
    console.log("Starting realtime integration tests...\n");

    const io = createMockIO();

    // Test 1: High readings should generate and emit alerts.
    const highReading = {
        deviceId: "DEV001",
        temperature: 65,
        humidity: 85,
        pressure: 20,
        timestamp: new Date().toISOString()
    };

    const highResult = processAndEmitTelemetry(
        highReading,
        io
    );

    assert.ok(highResult.alertCount > 0);

    assert.strictEqual(
        highResult.emittedCount,
        highResult.alertCount
    );

    assert.strictEqual(
        io.events.length,
        highResult.alertCount
    );

    console.log("PASS: Generated alerts were emitted");

    // Test 2: All events should use the expected event name.
    io.events.forEach((event) => {
        assert.strictEqual(
            event.eventName,
            "telemetry:alert"
        );
    });

    console.log("PASS: Correct event name used");

    // Test 3: Event data should contain device details.
    io.events.forEach((event) => {
        assert.strictEqual(
            event.alert.deviceId,
            "DEV001"
        );

        assert.ok(event.alert.ruleId);
        assert.ok(event.alert.severity);
    });

    console.log("PASS: Emitted alerts contain device details");

    // Test 4: Normal readings should not emit alerts.
    const normalIO = createMockIO();

    const normalReading = {
        deviceId: "DEV002",
        temperature: 25,
        humidity: 50,
        pressure: 35,
        timestamp: new Date().toISOString()
    };

    const normalResult = processAndEmitTelemetry(
        normalReading,
        normalIO
    );

    assert.strictEqual(normalResult.alertCount, 0);
    assert.strictEqual(normalResult.emittedCount, 0);
    assert.strictEqual(normalIO.events.length, 0);

    console.log("PASS: Normal readings emit no alerts");

    console.log("\nAll realtime integration tests passed.");
}

try {
    runTests();
} catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;
}
