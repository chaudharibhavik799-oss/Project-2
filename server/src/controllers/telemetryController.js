const Telemetry = require("../models/Telemetry");
const Device = require("../models/Device");

// Store incoming telemetry data
const createTelemetry = async (req, res) => {
    try {
        const { deviceId, temperature, humidity, pressure } = req.body;

        const device = await Device.findOne({ deviceId });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: "Registered device not found"
            });
        }

        const telemetry = await Telemetry.create({
            deviceId,
            temperature,
            humidity,
            pressure
        });

        res.status(201).json({
            success: true,
            message: "Telemetry saved successfully",
            data: telemetry
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to save telemetry",
            error: error.message
        });
    }
};

// Retrieve the latest telemetry records
const getTelemetry = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 50, 1),
            200
        );

        const records = await Telemetry.find()
            .sort({ timestamp: -1 })
            .limit(limit);

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve telemetry",
            error: error.message
        });
    }
};

// Retrieve telemetry belonging to one device
const getDeviceTelemetry = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 50, 1),
            200
        );

        const records = await Telemetry.find({
            deviceId: req.params.deviceId
        })
            .sort({ timestamp: -1 })
            .limit(limit);

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve device telemetry",
            error: error.message
        });
    }
};


// Retrieve telemetry using filters and pagination
const filterTelemetry = async (req, res) => {
    try {
        const {
            deviceId,
            startDate,
            endDate,
            minTemperature,
            maxTemperature,
            minHumidity,
            maxHumidity,
            minPressure,
            maxPressure
        } = req.query;

        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const query = {};

        if (deviceId) {
            query.deviceId = deviceId;
        }

        if (startDate || endDate) {
            query.timestamp = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid startDate"
                    });
                }

                query.timestamp.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid endDate"
                    });
                }

                query.timestamp.$lte = end;
            }

            if (
                query.timestamp.$gte &&
                query.timestamp.$lte &&
                query.timestamp.$gte > query.timestamp.$lte
            ) {
                return res.status(400).json({
                    success: false,
                    message: "startDate cannot be after endDate"
                });
            }
        }

        const numericFilters = [
            ["temperature", minTemperature, maxTemperature],
            ["humidity", minHumidity, maxHumidity],
            ["pressure", minPressure, maxPressure]
        ];

        for (const [field, min, max] of numericFilters) {
            if (min !== undefined || max !== undefined) {
                query[field] = {};

                if (min !== undefined) {
                    const value = Number(min);

                    if (!Number.isFinite(value)) {
                        return res.status(400).json({
                            success: false,
                            message: `Invalid minimum ${field}`
                        });
                    }

                    query[field].$gte = value;
                }

                if (max !== undefined) {
                    const value = Number(max);

                    if (!Number.isFinite(value)) {
                        return res.status(400).json({
                            success: false,
                            message: `Invalid maximum ${field}`
                        });
                    }

                    query[field].$lte = value;
                }

                if (
                    query[field].$gte !== undefined &&
                    query[field].$lte !== undefined &&
                    query[field].$gte > query[field].$lte
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Minimum ${field} cannot exceed maximum ${field}`
                    });
                }
            }
        }

        const skip = (page - 1) * limit;

        const [records, totalRecords] = await Promise.all([
            Telemetry.find(query)
                .sort({ timestamp: -1 })
                .skip(skip)
                .limit(limit),

            Telemetry.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            message: "Filtered telemetry retrieved successfully",
            pagination: {
                currentPage: page,
                pageSize: limit,
                totalRecords,
                totalPages: Math.ceil(totalRecords / limit)
            },
            count: records.length,
            data: records
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to filter telemetry",
            error: error.message
        });
    }
};


module.exports = {
    createTelemetry,
    getTelemetry,
    getDeviceTelemetry,
    filterTelemetry
};

