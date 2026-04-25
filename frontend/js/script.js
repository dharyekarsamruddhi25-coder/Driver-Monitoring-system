class DriverMonitoringDashboard {

    constructor() {

        this.ws = null;
        this.lastMetrics = {};

        this.initializeElements();
        this.connectWebSocket();

    }

    initializeElements() {

        // Metrics
        this.earValue = document.getElementById("ear-value");
        this.pitchValue = document.getElementById("pitch-value");
        this.yawValue = document.getElementById("yaw-value");
        this.stateValue = document.getElementById("state-value");

        // Camera
        this.cameraFeed = document.getElementById("camera-feed");

    }

    connectWebSocket() {

        const wsUrl = `ws://${window.location.hostname}:8765`;

        console.log("Connecting to:", wsUrl);

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {

            console.log("Connected to monitoring server");

        };

        this.ws.onmessage = (event) => {

            try {

                const data = JSON.parse(event.data);

                this.updateMetrics(data);

            } catch (error) {

                console.error("Error parsing WebSocket data:", error);

            }

        };

        this.ws.onclose = () => {

            console.log("Disconnected from server");

            setTimeout(() => {

                this.connectWebSocket();

            }, 3000);

        };

        this.ws.onerror = (error) => {

            console.error("WebSocket error:", error);

        };

    }

    updateMetrics(metrics) {

        this.lastMetrics = metrics;

        // EAR
        if (metrics.ear !== undefined && this.earValue) {

            const ear = parseFloat(metrics.ear);

            this.earValue.textContent = ear.toFixed(3);

        }

        // Pitch
        if (metrics.pitch !== undefined && this.pitchValue) {

            const pitch = parseFloat(metrics.pitch);

            this.pitchValue.textContent = pitch.toFixed(2);

        }

        // Yaw
        if (metrics.yaw !== undefined && this.yawValue) {

            const yaw = parseFloat(metrics.yaw);

            this.yawValue.textContent = yaw.toFixed(2);

        }

        // State
        if (metrics.state !== undefined && this.stateValue) {

            this.stateValue.textContent = metrics.state;

        }

        // Camera Frame
        if (metrics.frame && this.cameraFeed) {

            this.cameraFeed.src = "data:image/jpeg;base64," + metrics.frame;

        }

    }

}

document.addEventListener("DOMContentLoaded", () => {

    new DriverMonitoringDashboard();

});