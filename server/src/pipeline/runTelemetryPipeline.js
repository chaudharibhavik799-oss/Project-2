
const generateTelemetry = require("../simulator/generateTelemetry");
const devices = require("../simulator/deviceConfig");

const {
    processTelemetryReading
} = require("./telemetryPipeline");

// Run one complete simulation cycle.
function runPipelineCycle() {
    console.log("\n======================================");
    console.log("NEXUSFLOW TELEMETRY PIPELINE");
    console.log("======================================");
    console.log("Time:", new Date().toLocaleString());

    devices.forEach((deviceId) => {
        try {
            // Step 1: Generate sensor data.
            const reading = generateTelemetry(deviceId);

            // Step 2: Process the reading through the pipeline.
            const result = processTelemetryReading(reading);

            // Step 3: Display the processing summary.
            console.log("\nDevice:", result.deviceId);
            console.log("Temperature:", result.reading.temperature);
            console.log("Humidity:", result.reading.humidity);
            console.log("Pressure:", result.reading.pressure);
            console.log("Triggered rules:", result.evaluation.triggeredCount);
            console.log("Generated alerts:", result.alertCount);
            console.log("Status:", result.status);

            // Step 4: Display generated alerts.
            if (result.alerts.length > 0) {
                console.log("ALERT DETAILS:");

                result.alerts.forEach((alert) => {
                    console.log(
                        `[${alert.severity.toUpperCase()}]`,
                        alert.message
                    );
                });
            } else {
                console.log("No alerts for this device.");
            }

        } catch (error) {
            console.error(
                `Error processing device ${deviceId}:`,
                error.message
            );
        }
    });

    console.log("\nSimulation cycle completed.");
}

// Run immediately once.
runPipelineCycle();

// Repeat every 3 seconds.
const intervalId = setInterval(runPipelineCycle, 3000);

// Stop safely with Ctrl+C.
process.on("SIGINT", () => {
    console.log("\nStopping NexusFlow pipeline...");
    clearInterval(intervalId);
    process.exit(0);
});
