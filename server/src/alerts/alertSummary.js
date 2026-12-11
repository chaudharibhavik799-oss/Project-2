
function summarizeAlerts(alerts) {
    if (!Array.isArray(alerts)) {
        throw new Error("Alerts must be provided as an array");
    }

    const summary = {
        totalAlerts: alerts.length,
        warningCount: 0,
        criticalCount: 0,
        deviceCounts: {}
    };

    alerts.forEach((alert) => {
        if (!alert || typeof alert !== "object" || Array.isArray(alert)) {
            throw new Error("Invalid alert object");
        }

        if (typeof alert.deviceId !== "string" || !alert.deviceId.trim()) {
            throw new Error("Alert must have a valid device ID");
        }

        if (alert.severity === "warning") {
            summary.warningCount++;
        } else if (alert.severity === "critical") {
            summary.criticalCount++;
        } else {
            throw new Error("Invalid alert severity");
        }

        summary.deviceCounts[alert.deviceId] =
            (summary.deviceCounts[alert.deviceId] || 0) + 1;
    });

    return summary;
}

module.exports = { summarizeAlerts };
