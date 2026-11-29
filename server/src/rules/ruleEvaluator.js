
const { validateRule, loadRules } = require("./ruleEngine");

// Compare sensor values with configured thresholds.
function compareValues(actualValue, operator, threshold) {
    switch (operator) {
        case ">":
            return actualValue > threshold;

        case "<":
            return actualValue < threshold;

        case ">=":
            return actualValue >= threshold;

        case "<=":
            return actualValue <= threshold;

        case "==":
            return actualValue === threshold;

        case "!=":
            return actualValue !== threshold;

        default:
            throw new Error(`Unsupported operator: ${operator}`);
    }
}

// Evaluate one rule against one telemetry reading.
function evaluateRule(reading, rule) {
    if (
        !reading ||
        typeof reading !== "object" ||
        Array.isArray(reading)
    ) {
        throw new Error("Invalid telemetry reading");
    }

    validateRule(rule);

    if (!rule.enabled) {
        return {
            ruleId: rule.id,
            ruleName: rule.name,
            deviceId: reading.deviceId,
            severity: rule.severity,
            triggered: false,
            reason: "Rule is disabled"
        };
    }

    const actualValue = reading[rule.metric];

    if (
        typeof actualValue !== "number" ||
        !Number.isFinite(actualValue)
    ) {
        throw new Error(
            `Invalid reading for metric: ${rule.metric}`
        );
    }

    const triggered = compareValues(
        actualValue,
        rule.operator,
        rule.threshold
    );

    return {
        ruleId: rule.id,
        ruleName: rule.name,
        deviceId: reading.deviceId,
        metric: rule.metric,
        actualValue: actualValue,
        operator: rule.operator,
        threshold: rule.threshold,
        severity: rule.severity,
        triggered: triggered
    };
}

// Evaluate all rules and classify triggered results by severity.
function evaluateTelemetry(reading, rules = loadRules()) {
    if (
        !reading ||
        typeof reading !== "object" ||
        Array.isArray(reading)
    ) {
        throw new Error("Invalid telemetry reading");
    }

    if (!Array.isArray(rules)) {
        throw new Error("Rules must be an array");
    }

    // Evaluate every configured rule.
    const results = rules.map((rule) => {
        return evaluateRule(reading, rule);
    });

    // Keep only triggered rules.
    const triggeredRules = results.filter((result) => {
        return result.triggered === true;
    });

    // Separate warning and critical rules.
    const warningRules = triggeredRules.filter((result) => {
        return result.severity === "warning";
    });

    const criticalRules = triggeredRules.filter((result) => {
        return result.severity === "critical";
    });

    // Return evaluation and severity information.
    return {
        deviceId: reading.deviceId,
        timestamp: reading.timestamp,

        totalRules: results.length,

        triggeredCount: triggeredRules.length,

        severitySummary: {
            warning: warningRules.length,
            critical: criticalRules.length
        },

        results: results,

        triggeredRules: triggeredRules,

        warningRules: warningRules,

        criticalRules: criticalRules
    };
}

module.exports = {
    compareValues,
    evaluateRule,
    evaluateTelemetry
};
