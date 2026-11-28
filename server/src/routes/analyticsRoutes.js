const express = require("express");

const {
    getAlertAnalytics
} = require("../controllers/analyticsController");

const router = express.Router();

router.get("/alerts", getAlertAnalytics);

module.exports = router;