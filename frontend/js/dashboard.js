// Dashboard-specific functionality
let speedHistory = [];
const maxHistoryPoints = 50;

document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('speedChart');
    if (canvas) {
        initChart(canvas);
    }
    
    // Load settings
    const stored = localStorage.getItem('safeDriveSettings');
    if (stored && window.CONFIG) {
        try {
            const settings = JSON.parse(stored);
            window.CONFIG.speedLimit = settings.speedLimit || 60;
        } catch (e) {
            console.error('Error loading settings:', e);
        }
    }
    // Update status badge pulse
    const statusBadge = document.getElementById('status');
    if (statusBadge) {
        if (statusBadge.textContent.trim() !== 'SAFE') {
            statusBadge.classList.add('status-pulse');
        } else {
            statusBadge.classList.remove('status-pulse');
        }
    }
});

function initChart(canvas) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    function drawChart() {
        ctx.clearRect(0, 0, width, height);
        
        if (speedHistory.length < 2) {
            ctx.fillStyle = '#999';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No data yet. Simulate speed to see chart.', width / 2, height / 2);
            return;
        }

        // Draw grid
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const y = (height / 10) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw line
        ctx.strokeStyle = '#1a3c6b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        const stepX = width / (speedHistory.length - 1);
        const maxSpeed = Math.max(...speedHistory, 120);
        
        speedHistory.forEach((speed, index) => {
            const x = index * stepX;
            const y = height - (speed / maxSpeed) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();

        // Draw points
        ctx.fillStyle = '#1a3c6b';
        speedHistory.forEach((speed, index) => {
            const x = index * stepX;
            const y = height - (speed / maxSpeed) * height;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    const originalSimulateSpeed = window.simulateSpeed;
    window.simulateSpeed = function() {
        if (originalSimulateSpeed) {
            originalSimulateSpeed();
        }
        
        const speedElement = document.getElementById('speed');
        if (speedElement) {
            const speed = parseInt(speedElement.textContent) || 0;
            speedHistory.push(speed);
            
            if (speedHistory.length > maxHistoryPoints) {
                speedHistory.shift();
            }
            
            drawChart();
        }
    };

    drawChart();
}
