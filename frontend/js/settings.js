document.addEventListener('DOMContentLoaded', function() {

    loadSettings();

    const speedLimitSlider = document.getElementById('speedLimit');
    const speedLimitDisplay = document.getElementById('speedLimitDisplay');
    if (speedLimitSlider && speedLimitDisplay) {
        speedLimitSlider.addEventListener('input', function() {
            speedLimitDisplay.textContent = this.value;
            if (window.CONFIG) {
                window.CONFIG.speedLimit = parseInt(this.value);
            }
        });
    }

    const drowsinessSlider = document.getElementById('drowsinessSensitivity');
    const drowsinessDisplay = document.getElementById('drowsinessDisplay');
    if (drowsinessSlider && drowsinessDisplay) {
        const labels = ['Very Low', 'Low', 'Medium', 'High', 'Very High'];
        drowsinessSlider.addEventListener('input', function() {
            drowsinessDisplay.textContent = labels[this.value - 1];
        });
    }

    const retentionSlider = document.getElementById('historyRetention');
    const retentionDisplay = document.getElementById('retentionDisplay');
    if (retentionSlider && retentionDisplay) {
        retentionSlider.addEventListener('input', function() {
            retentionDisplay.textContent = this.value;
        });
    }
});

function saveSettings() {
    const settings = {
        speedLimit: parseInt(document.getElementById('speedLimit').value) || 60,
        enableSound: document.getElementById('enableSound').checked,
        enableVisual: document.getElementById('enableVisual').checked,
        enableNotifications: document.getElementById('enableNotifications').checked,
        drowsinessSensitivity: parseInt(document.getElementById('drowsinessSensitivity').value) || 3,
        historyRetention: parseInt(document.getElementById('historyRetention').value) || 30
    };

    localStorage.setItem('safeDriveSettings', JSON.stringify(settings));
    
    if (window.CONFIG) {
        window.CONFIG.speedLimit = settings.speedLimit;
    }

    alert('Settings saved successfully!');
}

function loadSettings() {
    const stored = localStorage.getItem('safeDriveSettings');
    if (stored) {
        try {
            const settings = JSON.parse(stored);
            
            if (document.getElementById('speedLimit')) {
                document.getElementById('speedLimit').value = settings.speedLimit || 60;
                document.getElementById('speedLimitDisplay').textContent = settings.speedLimit || 60;
            }
            
            if (document.getElementById('enableSound')) {
                document.getElementById('enableSound').checked = settings.enableSound !== false;
            }
            
            if (document.getElementById('enableVisual')) {
                document.getElementById('enableVisual').checked = settings.enableVisual !== false;
            }
            
            if (document.getElementById('enableNotifications')) {
                document.getElementById('enableNotifications').checked = settings.enableNotifications !== false;
            }
            
            if (document.getElementById('drowsinessSensitivity')) {
                document.getElementById('drowsinessSensitivity').value = settings.drowsinessSensitivity || 3;
                const labels = ['Very Low', 'Low', 'Medium', 'High', 'Very High'];
                document.getElementById('drowsinessDisplay').textContent = labels[(settings.drowsinessSensitivity || 3) - 1];
            }
            
            if (document.getElementById('historyRetention')) {
                document.getElementById('historyRetention').value = settings.historyRetention || 30;
                document.getElementById('retentionDisplay').textContent = settings.historyRetention || 30;
            }

            if (window.CONFIG) {
                window.CONFIG.speedLimit = settings.speedLimit || 60;
            }
        } catch (e) {
            console.error('Error loading settings:', e);
        }
    }
}

function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
        localStorage.removeItem('safeDriveSettings');
        location.reload();
    }
}

function clearAllData() {
    if (confirm('Are you sure you want to clear ALL data? This includes history and cannot be undone.')) {
        localStorage.removeItem('drivingHistory');
        localStorage.removeItem('safeDriveSettings');
        alert('All data has been cleared.');
        location.reload();
    }
}

window.saveSettings = saveSettings;
window.resetSettings = resetSettings;
window.clearAllData = clearAllData;
