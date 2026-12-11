
const Alert = require("../models/Alert");
const Telemetry = require("../models/Telemetry");

// Generate alert analytics for the dashboard
const getAlertAnalytics = async (req, res) => {
    try {
        const [
            totalAlerts,
            activeAlerts,
            resolvedAlerts,
            severityStats,
            deviceStats
        ] = await Promise.all([
            Alert.countDocuments(),

            Alert.countDocuments({
                status: "active"
            }),

            Alert.countDocuments({
                status: "resolved"
            }),

            Alert.aggregate([
                {
                    $group: {
                        _id: "$severity",
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: {
                        count: -1
                    }
                }
            ]),

            Alert.aggregate([
                {
                    $group: {
                        _id: "$deviceId",
                        totalAlerts: { $sum: 1 },
                        activeAlerts: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "active"] },
                                    1,
                                    0
                                ]
                            }
                        },
                        resolvedAlerts: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "resolved"] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                {
                    $sort: {
                        totalAlerts: -1
                    }
                }
            ])
        ]);

        const severityBreakdown = {
            low: 0,
            medium: 0,
            high: 0,
            critical: 0
        };

        severityStats.forEach((item) => {
            severityBreakdown[item._id] = item.count;
        });

        res.status(200).json({
            success: true,
            message: "Alert analytics retrieved successfully",
            data: {
                totalAlerts,
                activeAlerts,
                resolvedAlerts,
                severityBreakdown,
                deviceBreakdown: deviceStats
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve alert analytics",
            error: error.message
        });
    }
};

// Generate telemetry analytics for the dashboard
const getTelemetryAnalytics = async (req, res) => {
    try {
        const analytics = await Telemetry.aggregate([
            {
                $group: {
                    _id: null,

                    totalRecords: { $sum: 1 },

                    averageTemperature: { $avg: "$temperature" },
                    minimumTemperature: { $min: "$temperature" },
                    maximumTemperature: { $max: "$temperature" },

                    averageHumidity: { $avg: "$humidity" },
                    minimumHumidity: { $min: "$humidity" },
                    maximumHumidity: { $max: "$humidity" },

                    averagePressure: { $avg: "$pressure" },
                    minimumPressure: { $min: "$pressure" },
                    maximumPressure: { $max: "$pressure" }
                }
            }
        ]);

        const result = analytics[0] || {
            totalRecords: 0,
            averageTemperature: null,
            minimumTemperature: null,
            maximumTemperature: null,
            averageHumidity: null,
            minimumHumidity: null,
            maximumHumidity: null,
            averagePressure: null,
            minimumPressure: null,
            maximumPressure: null
        };

        delete result._id;

        res.status(200).json({
            success: true,
            message: "Telemetry analytics retrieved successfully",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve telemetry analytics",
            error: error.message
        });
    }
};

module.exports = {
    getAlertAnalytics,
    getTelemetryAnalytics
};
