const express = require("express");

const {
    createTelemetry,
    getTelemetry,
    getDeviceTelemetry,
    filterTelemetry
} = require("../controllers/telemetryController");

const validateTelemetry = require("../middleware/validateTelemetry");

const router = express.Router();

router.post("/", validateTelemetry, createTelemetry);

// Keep /filter before /:deviceId
router.get("/filter", filterTelemetry);

router.get("/", getTelemetry);
router.get("/:deviceId", getDeviceTelemetry);

module.exports = router;