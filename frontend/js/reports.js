let currentPage = 1;
const itemsPerPage = 20;
let filteredLogs = [];

document.addEventListener('DOMContentLoaded', function() {
    loadLogs();
    updateStatistics();
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    
    if (startDateInput) startDateInput.value = weekAgo.toISOString().split('T')[0];
    if (endDateInput) endDateInput.value = today.toISOString().split('T')[0];
});

function loadLogs() {

    const storedLogs = window.SafeDriveSystem?.loadFromLocalStorage('monitoringLogs');
    
    if (storedLogs && storedLogs.length > 0) {
        filteredLogs = storedLogs;
    } else {

        filteredLogs = generateSampleLogs();
    }
    
    displayLogs();
    updateStatistics();
}

function generateSampleLogs() {
    const sampleLogs = [];
    const eventTypes = ['Drowsiness Detected', 'Phone Usage Detected', 'Head Pose Deviation', 'Distraction Detected'];
    const riskLevels = ['Low', 'Medium', 'High'];
    
    const today = new Date();
    for (let i = 0; i < 50; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        date.setHours(Math.floor(Math.random() * 24));
        date.setMinutes(Math.floor(Math.random() * 60));
        
        const riskLevel = riskLevels[Math.floor(Math.random() * riskLevels.length)];
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        
        sampleLogs.push({
            timestamp: date.toLocaleTimeString(),
            date: date.toLocaleDateString(),
            event: eventType,
            risk: riskLevel,
            details: 'Simulated event data',
            duration: Math.floor(Math.random() * 30) + 's'
        });
    }

    sampleLogs.sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.timestamp);
        const dateB = new Date(b.date + ' ' + b.timestamp);
        return dateB - dateA;
    });
    
    return sampleLogs;
}

function filterLogs() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    const riskFilter = document.getElementById('riskFilter')?.value;
    const eventFilter = document.getElementById('eventFilter')?.value;

    const allLogs = window.SafeDriveSystem?.loadFromLocalStorage('monitoringLogs') || generateSampleLogs();
    
    filteredLogs = allLogs.filter(log => {

        if (startDate || endDate) {
            const logDate = new Date(log.date);
            if (startDate && logDate < new Date(startDate)) return false;
            if (endDate && logDate > new Date(endDate)) return false;
        }

        if (riskFilter && riskFilter !== 'all') {
            if (log.risk.toLowerCase() !== riskFilter.toLowerCase()) return false;
        }

        if (eventFilter && eventFilter !== 'all') {
            const eventLower = log.event.toLowerCase();
            if (!eventLower.includes(eventFilter.toLowerCase().replace('_', ' '))) return false;
        }
        
        return true;
    });
    
    currentPage = 1;
    displayLogs();
    updateStatistics();
}

function displayLogs() {
    const tableBody = document.getElementById('logsTableBody');
    if (!tableBody) return;
    
    if (filteredLogs.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: var(--spacing-lg); color: var(--medium-gray);">
                    No events found matching the selected filters.
                </td>
            </tr>
        `;
        updatePagination();
        return;
    }

    const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    tableBody.innerHTML = pageLogs.map(log => {
        const riskClass = log.risk.toLowerCase();
        return `
            <tr>
                <td>${log.timestamp}</td>
                <td>${log.date}</td>
                <td>${log.event}</td>
                <td><span class="dashboard-status status-${riskClass}">${log.risk}</span></td>
                <td>${log.details}</td>
                <td>${log.duration || 'N/A'}</td>
            </tr>
        `;
    }).join('');
    
    updatePagination(totalPages);
}

function updatePagination(totalPages = 1) {
    const currentPageSpan = document.getElementById('currentPage');
    const totalPagesSpan = document.getElementById('totalPages');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (currentPageSpan) currentPageSpan.textContent = currentPage;
    if (totalPagesSpan) totalPagesSpan.textContent = totalPages;
    
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        displayLogs();
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayLogs();
    }
}

function updateStatistics() {
    const total = filteredLogs.length;
    const low = filteredLogs.filter(log => log.risk.toLowerCase() === 'low').length;
    const medium = filteredLogs.filter(log => log.risk.toLowerCase() === 'medium').length;
    const high = filteredLogs.filter(log => log.risk.toLowerCase() === 'high').length;
    
    const totalElement = document.getElementById('totalEvents');
    const lowElement = document.getElementById('lowRisk');
    const mediumElement = document.getElementById('mediumRisk');
    const highElement = document.getElementById('highRisk');
    
    if (totalElement) totalElement.textContent = total;
    if (lowElement) lowElement.textContent = low;
    if (mediumElement) mediumElement.textContent = medium;
    if (highElement) highElement.textContent = high;
}

function exportLogs() {
    if (filteredLogs.length === 0) {
        alert('No logs to export');
        return;
    }
    
    const filename = `safe-drive-logs-${new Date().toISOString().split('T')[0]}.csv`;
    window.SafeDriveSystem?.exportToCSV(filteredLogs, filename);
}
