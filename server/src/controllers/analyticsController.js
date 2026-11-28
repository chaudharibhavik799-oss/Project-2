
const Alert = require("../models/Alert");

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

module.exports = {
    getAlertAnalytics
};
