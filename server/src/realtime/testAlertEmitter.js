
const assert = require("assert");

const {
    emitAlerts,
    DEFAULT_ALERT_EVENT
} = require("./alertEmitter");

// A mock Socket.IO object records emitted events.
// No real server or browser connection is needed.
function createMockIO() {
    const emittedEvents = [];

    return {
        emittedEvents,

        emit(eventName, data) {
            emittedEvents.push({
                eventName,
                data
            });
        }
    };
}

function runTests() {
    console.log("Starting alert emitter tests...\n");

    const io = createMockIO();

    const alerts = [
        {
            alertId: "A001",
            deviceId: "DEV001",
            ruleId: "RULE001",
            severity: "warning",
            message: "Temperature exceeded warning threshold"
        },
        {
            alertId: "A002",
            deviceId: "DEV001",
            ruleId: "RULE002",
            severity: "critical",
            message: "Temperature exceeded critical threshold"
        }
    ];

    // Test 1: Emit two alerts.
    const count = emitAlerts(io, alerts);

    assert.strictEqual(count, 2);
    assert.strictEqual(io.emittedEvents.length, 2);

    console.log("PASS: Two alerts emitted");

    // Test 2: Check default event name.
    assert.strictEqual(
        io.emittedEvents[0].eventName,
        DEFAULT_ALERT_EVENT
    );

    console.log("PASS: Default event name is used");

    // Test 3: Check emitted alert data.
    assert.strictEqual(
        io.emittedEvents[0].data.alertId,
        "A001"
    );

    console.log("PASS: Correct alert data emitted");

    // Test 4: Check critical alert.
    assert.strictEqual(
        io.emittedEvents[1].data.severity,
        "critical"
    );

    console.log("PASS: Critical alert emitted");

    // Test 5: Empty alerts.
    const emptyIO = createMockIO();

    const emptyCount = emitAlerts(emptyIO, []);

    assert.strictEqual(emptyCount, 0);
    assert.strictEqual(emptyIO.emittedEvents.length, 0);

    console.log("PASS: Empty alert list handled");

    // Test 6: Invalid Socket.IO instance.
    assert.throws(() => {
        emitAlerts(null, alerts);
    }, /Socket.IO instance is required/);

    console.log("PASS: Invalid Socket.IO instance rejected");

    // Test 7: Invalid alert array.
    assert.throws(() => {
        emitAlerts(io, {});
    }, /Alerts must be an array/);

    console.log("PASS: Invalid alert array rejected");

    // Test 8: Invalid severity.
    assert.throws(() => {
        emitAlerts(createMockIO(), [
            {
                deviceId: "DEV001",
                ruleId: "RULE001",
                severity: "unknown"
            }
        ]);
    }, /Invalid alert severity/);

    console.log("PASS: Invalid severity rejected");

    // Test 9: Custom event name.
    const customIO = createMockIO();

    emitAlerts(customIO, [alerts[0]], "custom:alert");

    assert.strictEqual(
        customIO.emittedEvents[0].eventName,
        "custom:alert"
    );

    console.log("PASS: Custom event name supported");

    console.log("\nAll alert emitter tests passed.");
}

try {
    runTests();
} catch (error) {
    console.error("\nTEST FAILED:", error.message);
    process.exitCode = 1;
}
