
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
            Telemetry.countDocuments(),

            Device.countDocuments({
                status: "offline"
            }),

            Device.find().lean()
        ]);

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

        const deviceSummary = devices.map((device) => ({
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            location: device.location,
            status: device.status,
            latestTelemetry:
                telemetryMap.get(device.deviceId) || null
        }));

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

        const devicesWithTelemetry = deviceSummary.filter(
           (device) => device.latestTelemetry !== null
        ).length;

        const devicesWithoutTelemetry =
        deviceSummary.length - devicesWithTelemetry;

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
