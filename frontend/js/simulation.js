function simulateSpeed() {
    const speed = Math.floor(Math.random() * 120);
    const speedElement = document.getElementById("speed");
    if (speedElement) {
        speedElement.innerText = speed;
    }
    evaluateSpeed(speed);
}

function simulateDrowsiness() {
    showAlert("Driver Drowsiness Detected", "Warning");
}

function simulatePhone() {
    showAlert("Mobile Phone Usage Detected", "Warning");
}

function simulateLane() {
    showAlert("Lane Deviation Detected", "Warning");
}

function simulateBraking() {
    showAlert("Sudden Braking Detected", "Danger");
}
