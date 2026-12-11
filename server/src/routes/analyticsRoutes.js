
const express = require("express");

const {
    getAlertAnalytics,
    getTelemetryAnalytics
} = require("../controllers/analyticsController");

const router = express.Router();

// Alert analytics API
router.get("/alerts", getAlertAnalytics);

// Telemetry analytics API
router.get("/telemetry", getTelemetryAnalytics);

module.exports = router;
