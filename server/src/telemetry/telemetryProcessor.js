
function processTelemetry(reading) {
    // Check that the input is a valid object.
    if (
        !reading ||
        typeof reading !== "object" ||
        Array.isArray(reading)
    ) {
        throw new Error("Telemetry must be a valid object");
    }

    // Check device ID.
    if (
        typeof reading.deviceId !== "string" ||
        reading.deviceId.trim().length === 0
    ) {
        throw new Error("Valid device ID is required");
    }

    // Validate sensor values.
    const sensorFields = [
        "temperature",
        "humidity",
        "pressure"
    ];

    sensorFields.forEach((field) => {
        if (
            typeof reading[field] !== "number" ||
            !Number.isFinite(reading[field])
        ) {
            throw new Error(`Invalid ${field} reading`);
        }
    });

    // Validate timestamp.
    if (
        typeof reading.timestamp !== "string" ||
        Number.isNaN(Date.parse(reading.timestamp))
    ) {
        throw new Error("Invalid telemetry timestamp");
    }

    // Return clean and normalized telemetry.
    return {
        deviceId: reading.deviceId.trim(),
        temperature: reading.temperature,
        humidity: reading.humidity,
        pressure: reading.pressure,
        timestamp: new Date(reading.timestamp).toISOString()
    };
}

module.exports = processTelemetry;
