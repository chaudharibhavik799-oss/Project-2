
const Device = require("../models/Device");
const Telemetry = require("../models/Telemetry");

const getDashboardSummary = async (req, res) => {
    try {
        // Get device statistics and telemetry count
        const [
            totalDevices,
            onlineDevices,
            offlineDevices,
            totalTelemetryRecords,
            devices
        ] = await Promise.all([
            Device.countDocuments(),
            Device.countDocuments({ status: "online" }),
            Device.countDocuments({ status: "offline" }),
            Telemetry.countDocuments(),
            Device.find().lean()
        ]);

        // Get latest telemetry for each device
        const latestTelemetry = await Telemetry.aggregate([
            { $sort: { timestamp: -1 } },
            {
                $group: {
                    _id: "$deviceId",
                    temperature: { $first: "$temperature" },
                    humidity: { $first: "$humidity" },
                    pressure: { $first: "$pressure" },
                    timestamp: { $first: "$timestamp" }
                }
            }
        ]);

        // Create telemetry lookup map
        const telemetryMap = new Map(
            latestTelemetry.map((item) => [item._id, item])
        );

        // Calculate telemetry availability
        const devicesWithTelemetry = devices.filter(
            (device) => telemetryMap.has(device.deviceId)
        ).length;

        const devicesWithoutTelemetry =
            totalDevices - devicesWithTelemetry;

        // Location-wise device breakdown
        const locationBreakdown = await Device.aggregate([
            {
                $group: {
                    _id: { $ifNull: ["$location", "Unknown"] },
                    deviceCount: { $sum: 1 }
                }
            },
            { $sort: { deviceCount: -1 } }
        ]);

        // Apply status and search filters
        const requestedStatus = req.query.status;
        const searchQuery = req.query.search?.trim().toLowerCase();

        const deviceSummary = devices
            .filter((device) => {
                const matchesStatus =
                    !requestedStatus ||
                    device.status === requestedStatus;

                const deviceId =
                    (device.deviceId || "").toLowerCase();

                const deviceName =
                    (device.deviceName || "").toLowerCase();

                const matchesSearch =
                    !searchQuery ||
                    deviceId.includes(searchQuery) ||
                    deviceName.includes(searchQuery);

                return matchesStatus && matchesSearch;
            })
            .map((device) => ({
                deviceId: device.deviceId,
                deviceName: device.deviceName,
                location: device.location,
                status: device.status,
                latestTelemetry:
                    telemetryMap.get(device.deviceId) || null
            }));

        // Pagination
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 5)
        );

        const totalMatchingDevices = deviceSummary.length;
        const totalPages = Math.ceil(totalMatchingDevices / limit);

        const paginatedDevices = deviceSummary.slice(
            (page - 1) * limit,
            page * limit
        );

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

                pagination: {
                    currentPage: page,
                    limit,
                    totalMatchingDevices,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1
                },

                devices: paginatedDevices
            }
        });

    } catch (error) {
        console.error("Dashboard summary error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve dashboard summary",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardSummary
};
