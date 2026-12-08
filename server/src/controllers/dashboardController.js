
const Device = require("../models/Device");
const Telemetry = require("../models/Telemetry");

// Generate device summary and latest sensor readings
const getDashboardSummary = async (req, res) => {
    try {
        const [
            totalDevices,
            onlineDevices,
            offlineDevices,
            totalTelemetryRecords,
            devices
        ] = await Promise.all([
            Device.countDocuments(),

            Device.countDocuments({
                status: "online"
            }),

            Device.countDocuments({
                status: "offline"
            }),

            Telemetry.countDocuments(),

            Device.find().lean()
        ]);

        // Get latest telemetry readings for each device
        const latestTelemetry = await Telemetry.aggregate([
            {
                $sort: {
                    timestamp: -1
                }
            },
            {
                $group: {
                    _id: "$deviceId",
                    temperature: {
                        $first: "$temperature"
                    },
                    humidity: {
                        $first: "$humidity"
                    },
                    pressure: {
                        $first: "$pressure"
                    },
                    timestamp: {
                        $first: "$timestamp"
                    }
                }
            }
        ]);

        const telemetryMap = new Map(
            latestTelemetry.map((record) => [
                record._id,
                record
            ])
        );

        // Filter devices by requested status
        const requestedStatus = req.query.status;

        const deviceSummary = devices
            .filter((device) => {
                if (!requestedStatus) {
                    return true;
                }

                return device.status === requestedStatus;
            })
            .map((device) => ({
                deviceId: device.deviceId,
                deviceName: device.deviceName,
                location: device.location,
                status: device.status,
                latestTelemetry:
                    telemetryMap.get(device.deviceId) || null
            }));

        // Group devices according to location
        const locationBreakdown = await Device.aggregate([
            {
                $group: {
                    _id: {
                        $ifNull: ["$location", "Unknown"]
                    },
                    deviceCount: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    deviceCount: -1
                }
            }
        ]);

        // Calculate telemetry availability
        const devicesWithTelemetry = devices.filter(
            (device) => telemetryMap.has(device.deviceId)
        ).length;

        const devicesWithoutTelemetry =
            totalDevices - devicesWithTelemetry;

        // Send dashboard response
        res.status(200).json({
            success: true,
            message: "Dashboard summary retrieved successfully",
            data: {
                generatedAt: new Date(),
                summary: "Device dashboard overview",
                lastUpdated: new Date().toISOString(),

                deviceStatistics: {
                    totalDevices,
                    onlineDevices,
                    offlineDevices,
                    devicesWithTelemetry,
                    devicesWithoutTelemetry,
                    totalTelemetryRecords
                },

                locationBreakdown,
                devices: deviceSummary
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard summary",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardSummary
};
