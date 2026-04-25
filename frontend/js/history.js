function logEvent(event, severity) {
    const table = document.getElementById("historyTable");
    if (!table) return;

    const noDataRow = table.querySelector('.no-data');
    if (noDataRow) {
        noDataRow.parentElement.remove();
    }

    const row = table.insertRow();
    const time = new Date().toLocaleTimeString();
    const date = new Date().toLocaleDateString();

    const headerRow = table.parentElement.querySelector('thead tr');
    const columnCount = headerRow ? headerRow.cells.length : 3;
    
    if (columnCount >= 5) {
        row.insertCell(0).innerText = time;
        row.insertCell(1).innerText = date;
        row.insertCell(2).innerText = event;
        const severityCell = row.insertCell(3);
        severityCell.innerText = severity;
        severityCell.className = severity ? severity.toLowerCase() : '';
        row.insertCell(4).innerText = '-';
    } else {
        row.insertCell(0).innerText = time;
        row.insertCell(1).innerText = event;
        const severityCell = row.insertCell(2);
        severityCell.innerText = severity;
        severityCell.className = severity ? severity.toLowerCase() : '';
    }

    const stored = localStorage.getItem('drivingHistory') || '[]';
    const history = JSON.parse(stored);
    history.push({
        time: time,
        date: date,
        event: event,
        severity: severity,
        details: '-'
    });

    if (history.length > 100) {
        history.shift();
    }

    localStorage.setItem('drivingHistory', JSON.stringify(history));

    if (typeof updateHistoryStats === 'function') {
        updateHistoryStats();
    }
}
