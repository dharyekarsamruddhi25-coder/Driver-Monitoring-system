let monitoringActive = false;
let monitoringInterval = null;
let scannerAnimation = null;

const simulatedData = {
    drowsiness: { value: 'Normal', status: 'safe', probability: 0.15 },
    distraction: { value: 'None', status: 'safe', type: null },
    headPose: { value: 'Forward', status: 'safe', pitch: -2, yaw: 1 },
    risk: { value: 'Low', status: 'safe', level: 0.1 },
    ear: 0.28,
    blinkFrequency: 15
};

document.addEventListener('DOMContentLoaded', function() {
    updateDashboard(simulatedData);

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 7);
    
    document.getElementById('startDate')?.setAttribute('value', yesterday.toISOString().split('T')[0]);
    document.getElementById('endDate')?.setAttribute('value', today.toISOString().split('T')[0]);
});


function startMonitoring() {
    if (monitoringActive) {
        return;
    }

    monitoringActive = true;
    const alertsContainer = document.getElementById('alertsContainer');
    
    if (alertsContainer) {
        alertsContainer.innerHTML = `
            <div class="alert alert-success">
                <strong>System Status:</strong> Monitoring started successfully. Processing live camera feed...
            </div>
        `;
    }

    monitoringInterval = setInterval(() => {
        updateMonitoringData();
    }, 2000); // Update every 2 seconds


    document.querySelector('button[onclick="startMonitoring()"]').disabled = true;
    document.querySelector('button[onclick="stopMonitoring()"]').disabled = false;
}

function stopMonitoring() {
    if (!monitoringActive) {
        return;
    }

    monitoringActive = false;
    
    if (monitoringInterval) {
        clearInterval(monitoringInterval);
        monitoringInterval = null;
    }

    const alertsContainer = document.getElementById('alertsContainer');
    if (alertsContainer) {
        alertsContainer.innerHTML = `
            <div class="alert alert-info">
                <strong>System Status:</strong> Monitoring stopped. No active alerts.
            </div>
        `;
    }

    document.querySelector('button[onclick="startMonitoring()"]').disabled = false;
    document.querySelector('button[onclick="stopMonitoring()"]').disabled = true;
}

function updateMonitoringData() {
    const random = Math.random();
    
    // Simulate drowsiness detection
    if (random < 0.1) {
        simulatedData.drowsiness = {
            value: 'Detected',
            status: 'warning',
            probability: 0.65
        };
        updateCard('drowsinessCard', 'warning');
        showAlert('Drowsiness detected! Eye closure pattern indicates fatigue.', 'warning');
        logEvent('Drowsiness Detected', 'Medium');
        sendEventToBackend('Drowsiness Detected', 'Medium');
        sendEventToBackend('Phone Usage Detected', 'Medium');
    } else if (random < 0.2) {
        simulatedData.drowsiness = {
            value: 'Normal',
            status: 'safe',
            probability: 0.15
        };
        updateCard('drowsinessCard', 'safe');
    }

    // Simulate distraction detection
    if (random > 0.85 && random < 0.9) {
        simulatedData.distraction = {
            value: 'Phone Usage',
            status: 'warning',
            type: 'phone'
        };
        updateCard('distractionCard', 'warning');
        showAlert('Distraction detected: Mobile phone usage identified.', 'warning');
        logEvent('Phone Usage Detected', 'Medium');
    } else if (random > 0.9) {
        simulatedData.distraction = {
            value: 'None',
            status: 'safe',
            type: null
        };
        updateCard('distractionCard', 'safe');
    }

    // Simulate head pose variations
    simulatedData.headPose.pitch = -2 + (Math.random() - 0.5) * 4;
    simulatedData.headPose.yaw = 1 + (Math.random() - 0.5) * 6;
    
    if (Math.abs(simulatedData.headPose.yaw) > 15) {
        simulatedData.headPose.value = 'Deviated';
        simulatedData.headPose.status = 'warning';
        updateCard('headPoseCard', 'warning');
    } else {
        simulatedData.headPose.value = 'Forward';
        simulatedData.headPose.status = 'safe';
        updateCard('headPoseCard', 'safe');
    }

    updateRiskLevel();

    simulatedData.ear = 0.25 + Math.random() * 0.1;
    simulatedData.blinkFrequency = 12 + Math.random() * 8;

    updateDashboard(simulatedData);
}

function updateRiskLevel() {
    let riskScore = 0;
    
    if (simulatedData.drowsiness.status === 'warning') riskScore += 0.4;
    if (simulatedData.distraction.status === 'warning') riskScore += 0.3;
    if (simulatedData.headPose.status === 'warning') riskScore += 0.2;
    
    if (riskScore >= 0.6) {
        simulatedData.risk = { value: 'High', status: 'danger', level: riskScore };
        updateCard('riskCard', 'danger');
    } else if (riskScore >= 0.3) {
        simulatedData.risk = { value: 'Medium', status: 'warning', level: riskScore };
        updateCard('riskCard', 'warning');
    } else {
        simulatedData.risk = { value: 'Low', status: 'safe', level: riskScore };
        updateCard('riskCard', 'safe');
    }
}

function updateDashboard(data) {
    const drowsinessValue = document.getElementById('drowsinessValue');
    const drowsinessStatus = document.getElementById('drowsinessStatus');
    if (drowsinessValue) drowsinessValue.textContent = data.drowsiness.value;
    if (drowsinessStatus) {
        drowsinessStatus.textContent = data.drowsiness.status === 'safe' ? 'Active' : 'Alert';
        drowsinessStatus.className = `dashboard-status status-${data.drowsiness.status}`;
        if (data.drowsiness.status !== 'safe') {
            drowsinessStatus.classList.add('status-pulse');
        } else {
            drowsinessStatus.classList.remove('status-pulse');
        }
    }

    const distractionValue = document.getElementById('distractionValue');
    const distractionStatus = document.getElementById('distractionStatus');
    if (distractionValue) distractionValue.textContent = data.distraction.value;
    if (distractionStatus) {
        distractionStatus.textContent = data.distraction.status === 'safe' ? 'Clear' : 'Detected';
        distractionStatus.className = `dashboard-status status-${data.distraction.status}`;
        
        if (data.distraction.status !== 'safe') {
            distractionStatus.classList.add('status-pulse');
        } else {
            distractionStatus.classList.remove('status-pulse');
        }
    }

    // Update head pose
    const headPoseValue = document.getElementById('headPoseValue');
    const headPoseStatus = document.getElementById('headPoseStatus');
    if (headPoseValue) headPoseValue.textContent = data.headPose.value;
    if (headPoseStatus) {
        headPoseStatus.textContent = data.headPose.status === 'safe' ? 'Normal' : 'Warning';
        headPoseStatus.className = `dashboard-status status-${data.headPose.status}`;
        
        if (data.headPose.status !== 'safe') {
            headPoseStatus.classList.add('status-pulse');
        } else {
            headPoseStatus.classList.remove('status-pulse');
        }
    }

    // Update risk
    const riskValue = document.getElementById('riskValue');
    const riskStatus = document.getElementById('riskStatus');
    if (riskValue) riskValue.textContent = data.risk.value;
    if (riskStatus) {
        riskStatus.textContent = data.risk.status === 'safe' ? 'Safe' : 
                                data.risk.status === 'warning' ? 'Caution' : 'Danger';
        riskStatus.className = `dashboard-status status-${data.risk.status}`;
        
        if (data.risk.status !== 'safe') {
            riskStatus.classList.add('status-pulse');
        } else {
            riskStatus.classList.remove('status-pulse');
        }
    }

    // Update detailed metrics
    const earValue = document.getElementById('earValue');
    const blinkValue = document.getElementById('blinkValue');
    const pitchValue = document.getElementById('pitchValue');
    const yawValue = document.getElementById('yawValue');
    
    if (earValue) earValue.textContent = data.ear.toFixed(2);
    if (blinkValue) blinkValue.textContent = Math.round(data.blinkFrequency);
    if (pitchValue) pitchValue.textContent = data.headPose.pitch.toFixed(1) + '°';
    if (yawValue) yawValue.textContent = data.headPose.yaw.toFixed(1) + '°';
}

function updateCard(cardId, status) {
    const card = document.getElementById(cardId);
    if (card) {
        card.className = `dashboard-card ${status}`;
    }
}

function logEvent(eventType, riskLevel) {
    const event = {
        timestamp: new Date().toLocaleTimeString(),
        date: new Date().toLocaleDateString(),
        event: eventType,
        risk: riskLevel,
        details: '-',
        duration: 'N/A'
    };

    const logs = window.SafeDriveSystem?.loadFromLocalStorage('monitoringLogs') || [];
    logs.unshift(event);

    if (logs.length > 1000) {
        logs.pop();
    }
    
    window.SafeDriveSystem?.saveToLocalStorage('monitoringLogs', logs);
}

function showAlert(message, type) {
    const alertsContainer = document.getElementById('alertsContainer');
    if (alertsContainer) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.innerHTML = `<strong>Alert:</strong> ${message}`;
        alertsContainer.insertBefore(alertDiv, alertsContainer.firstChild);

        setTimeout(() => {
            alertDiv.remove();
        }, 10000);
    }
}
async function sendEventToBackend(eventType, riskLevel) {
    try {
        const response = await fetch("http://127.0.0.1:8000/api/events/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                event_type: eventType,
                risk_level: riskLevel,
                details: eventType + " detected via monitoring system",
                duration: "2 sec",
                ear_value: simulatedData.ear,
                blink_frequency: Math.round(simulatedData.blinkFrequency),
                head_pitch: simulatedData.headPose.pitch,
                head_yaw: simulatedData.headPose.yaw,
                driver_id: "DR001",
                vehicle_id: "MH12AB1234"
            })
        });

        const data = await response.json();
        console.log("Saved to backend:", data);
    } catch (error) {
        console.error("Backend error:", error);
    }
}

window.addEventListener('beforeunload', function() {
    stopMonitoring();
});
