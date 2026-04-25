// History page specific functionality
document.addEventListener('DOMContentLoaded', function() {
    updateHistoryStats();
    
    loadHistoryFromStorage();
});

function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        const table = document.getElementById('historyTable');
        if (table) {
            table.innerHTML = '<tr><td colspan="5" class="no-data">No events recorded yet</td></tr>';
        }
        localStorage.removeItem('drivingHistory');
        updateHistoryStats();
    }
}

function exportHistory() {
    const table = document.getElementById('historyTable');
    if (!table) return;

    const rows = table.querySelectorAll('tr');
    if (rows.length === 0 || rows[0].querySelector('.no-data')) {
        alert('No history to export');
        return;
    }

    let csv = 'Time,Date,Event,Severity,Details\n';
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length > 0 && !row.querySelector('.no-data')) {
            const rowData = Array.from(cells).map(cell => `"${cell.textContent.trim()}"`).join(',');
            csv += rowData + '\n';
        }
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driving-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

function updateHistoryStats() {
    const table = document.getElementById('historyTable');
    if (!table) return;

    const rows = table.querySelectorAll('tbody tr');
    let totalEvents = 0;
    let warnings = 0;
    let dangers = 0;

    rows.forEach(row => {
        if (!row.querySelector('.no-data')) {
            totalEvents++;
            const cells = row.querySelectorAll('td');
            if (cells.length >= 3) {
                const severity = cells[2].textContent.trim().toLowerCase();
                if (severity === 'warning') {
                    warnings++;
                } else if (severity === 'danger') {
                    dangers++;
                }
            }
        }
    });

    const totalElement = document.getElementById('totalEvents');
    const warningElement = document.getElementById('warningCount');
    const dangerElement = document.getElementById('dangerCount');

    if (totalElement) totalElement.textContent = totalEvents;
    if (warningElement) warningElement.textContent = warnings;
    if (dangerElement) dangerElement.textContent = dangers;
}

function loadHistoryFromStorage() {
    const stored = localStorage.getItem('drivingHistory');
    if (stored) {
        try {
            const history = JSON.parse(stored);
            const table = document.getElementById('historyTable');
            if (table && history.length > 0) {
                table.innerHTML = '';
                history.forEach(item => {
                    addHistoryRow(item.time, item.date, item.event, item.severity, item.details);
                });
                updateHistoryStats();
            }
        } catch (e) {
            console.error('Error loading history:', e);
        }
    }
}

function addHistoryRow(time, date, event, severity, details) {
    const table = document.getElementById('historyTable');
    if (!table) return;

    const noDataRow = table.querySelector('.no-data');
    if (noDataRow) {
        const parent = noDataRow.parentElement;
        if (parent) {
            parent.remove();
        }
    }

    const row = table.insertRow();
    row.insertCell(0).textContent = time || new Date().toLocaleTimeString();
    row.insertCell(1).textContent = date || new Date().toLocaleDateString();
    row.insertCell(2).textContent = event || '';
    const severityCell = row.insertCell(3);
    severityCell.textContent = severity || '';
    severityCell.className = severity ? severity.toLowerCase() : '';
    row.insertCell(4).textContent = details || '-';
}

const originalLogEvent = window.logEvent;
window.logEvent = function(event, severity) {
    if (originalLogEvent) {
        originalLogEvent(event, severity);
    }

    const stored = localStorage.getItem('drivingHistory') || '[]';
    const history = JSON.parse(stored);
    history.push({
        time: new Date().toLocaleTimeString(),
        date: new Date().toLocaleDateString(),
        event: event,
        severity: severity,
        details: '-'
    });

    if (history.length > 100) {
        history.shift();
    }

    localStorage.setItem('drivingHistory', JSON.stringify(history));

    if (document.getElementById('totalEvents')) {
        updateHistoryStats();
    }
};
