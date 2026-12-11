
const processTelemetry = require("../telemetry/telemetryProcessor");
const { evaluateTelemetry } = require("../rules/ruleEvaluator");
const { generateAlerts } = require("../alerts/alertService");
const { summarizeAlerts } = require("../alerts/alertSummary");

/**
 * Runs one telemetry reading through the complete
 * validation, rule evaluation and alert generation flow.
 */
function processTelemetryReading(rawReading) {
    // Step 1: Validate and normalize incoming telemetry.
    const reading = processTelemetry(rawReading);

    // Step 2: Evaluate the reading against configured rules.
    const evaluation = evaluateTelemetry(reading);

    // Step 3: Generate alerts for triggered rules.
    const alerts = generateAlerts(evaluation);
    const alertSummary = summarizeAlerts(alerts);

    // Step 4: Return a complete processing result.
    return {
    deviceId: reading.deviceId,
    timestamp: reading.timestamp,
    reading,
    evaluation,
    alerts,
    alertCount: alerts.length,
    alertSummary,
    status: alerts.length > 0 ? "alerts_generated" : "normal"
};
}

module.exports = { processTelemetryReading };
