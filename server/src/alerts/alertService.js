
// Convert triggered Rule Engine results into structured alerts.

function generateAlerts(evaluation) {
    if (
        !evaluation ||
        typeof evaluation !== "object" ||
        Array.isArray(evaluation)
    ) {
        throw new Error("A valid evaluation result is required");
    }

    if (
        typeof evaluation.deviceId !== "string" ||
        evaluation.deviceId.trim() === ""
    ) {
        throw new Error("A valid device ID is required");
    }

    if (!Array.isArray(evaluation.triggeredRules)) {
        throw new Error("Triggered rules must be an array");
    }

    const createdAt = new Date().toISOString();

    const alerts = evaluation.triggeredRules.map((rule, index) => {
        if (rule.triggered !== true) {
            throw new Error("Only triggered rules can generate alerts");
        }

        if (!["warning", "critical"].includes(rule.severity)) {
            throw new Error("Invalid alert severity");
        }

        if (!rule.ruleId || !rule.ruleName) {
            throw new Error("Rule ID and rule name are required");
        }

        return {
            alertId: `${evaluation.deviceId}-${rule.ruleId}-${index + 1}`,
            deviceId: evaluation.deviceId,
            ruleId: rule.ruleId,
            ruleName: rule.ruleName,
            metric: rule.metric,
            actualValue: rule.actualValue,
            operator: rule.operator,
            threshold: rule.threshold,
            severity: rule.severity,
            message: `${rule.metric} value ${rule.actualValue} ${rule.operator} ${rule.threshold}`,
            telemetryTimestamp: evaluation.timestamp || null,
            createdAt: createdAt
        };
    });

    return alerts;
}

module.exports = {
    generateAlerts
};
