function evaluateSpeed(speed) {
    const status = document.getElementById("status");
    const alertBox = document.getElementById("alertBox");
    const speedLimit = window.CONFIG ? window.CONFIG.speedLimit : 60;

    if (status) {
        if (speed <= speedLimit) {
            status.innerText = "SAFE";
            status.className = "safe status-badge";
            status.classList.remove('status-pulse');
            if (alertBox) alertBox.innerText = "No alerts";
        }
        else if (speed <= speedLimit + 20) {
            status.innerText = "WARNING";
            status.className = "warning status-badge status-pulse";
            if (alertBox) alertBox.innerText = "Over-speeding Warning";
            if (typeof logEvent === 'function') {
                logEvent("Over-speeding", "Warning");
            }
        }
        else {
            status.innerText = "DANGER";
            status.className = "danger status-badge status-pulse";
            if (alertBox) alertBox.innerText = "Severe Over-speeding!";
            if (typeof logEvent === 'function') {
                logEvent("Over-speeding", "Danger");
            }
        }
    }
}

function showAlert(message, severity) {
    const alertBox = document.getElementById("alertBox");
    if (alertBox) {
        alertBox.innerText = message;
    }
    if (typeof logEvent === 'function') {
        logEvent(message, severity);
    }
    alert(message);
}
