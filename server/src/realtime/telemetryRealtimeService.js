
const {
    processTelemetryReading
} = require("../pipeline/telemetryPipeline");

const {
    emitAlerts,
    DEFAULT_ALERT_EVENT
} = require("./alertEmitter");

/**
 * Processes telemetry and emits generated alerts.
 *
 * @param {object} reading - Raw telemetry reading.
 * @param {object} io - Existing Socket.IO instance.
 * @param {string} eventName - Agreed event name.
 */
function processAndEmitTelemetry(
    reading,
    io,
    eventName = DEFAULT_ALERT_EVENT
) {
    // Validate telemetry, evaluate rules and generate alerts.
    const result = processTelemetryReading(reading);

    // Send alerts through the existing Socket.IO instance.
    const emittedCount = emitAlerts(
        io,
        result.alerts,
        eventName
    );

    return {
        ...result,
        emittedCount
    };
}

module.exports = {
    processAndEmitTelemetry
};
