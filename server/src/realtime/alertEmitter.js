
const DEFAULT_ALERT_EVENT = "telemetry:alert";

/**
 * Sends generated alerts through an existing Socket.IO instance.
 *
 * @param {object} io - Existing Socket.IO server instance.
 * @param {Array} alerts - Generated alert objects.
 * @param {string} eventName - Event name agreed with the team.
 * @returns {number} Number of alerts emitted.
 */
function emitAlerts(
    io,
    alerts,
    eventName = DEFAULT_ALERT_EVENT
) {
    if (!io || typeof io.emit !== "function") {
        throw new Error("A valid Socket.IO instance is required");
    }

    if (!Array.isArray(alerts)) {
        throw new Error("Alerts must be an array");
    }

    if (typeof eventName !== "string" || !eventName.trim()) {
        throw new Error("A valid event name is required");
    }

    alerts.forEach((alert) => {
        if (!alert || typeof alert !== "object" || Array.isArray(alert)) {
            throw new Error("Invalid alert object");
        }

        if (!alert.deviceId || !alert.ruleId || !alert.severity) {
            throw new Error("Alert is missing required information");
        }

        if (!["warning", "critical"].includes(alert.severity)) {
            throw new Error("Invalid alert severity");
        }

        io.emit(eventName, alert);
    });

    return alerts.length;
}

module.exports = {
    emitAlerts,
    DEFAULT_ALERT_EVENT
};
