document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('accessForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            submitRequest(e);
        });
    }
});

function submitRequest(event) {
    event.preventDefault();
    
    const formData = {
        fullName: document.getElementById('fullName').value,
        organization: document.getElementById('organization').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        useCase: document.getElementById('useCase').value,
        vehicleCount: document.getElementById('vehicleCount').value,
        additionalInfo: document.getElementById('additionalInfo').value,
        timestamp: new Date().toISOString()
    };

    if (!validateForm(formData)) {
        return;
    }

    const requests = window.SafeDriveSystem?.loadFromLocalStorage('accessRequests') || [];
    requests.push(formData);
    window.SafeDriveSystem?.saveToLocalStorage('accessRequests', requests);

    showSuccessMessage(formData);

    document.getElementById('accessForm').reset();
}

function validateForm(data) {

    if (!window.SafeDriveSystem?.validateEmail(data.email)) {
        alert('Please enter a valid email address');
        return false;
    }

    if (!window.SafeDriveSystem?.validatePhone(data.phone)) {
        alert('Please enter a valid phone number');
        return false;
    }

    if (!data.fullName || !data.organization || !data.useCase) {
        alert('Please fill in all required fields');
        return false;
    }
    
    return true;
}

function showSuccessMessage(data) {
    const form = document.getElementById('accessForm');
    if (!form) return;

    const successDiv = document.createElement('div');
    successDiv.className = 'alert alert-success';
    successDiv.style.marginBottom = 'var(--spacing-md)';
    successDiv.innerHTML = `
        <strong>Request Submitted Successfully!</strong><br>
        Thank you, ${data.fullName}. Your access request has been received. 
        Our team will review your request and contact you at ${data.email} within 2-3 business days.
    `;

    form.parentElement.insertBefore(successDiv, form);

    successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => {
        successDiv.remove();
    }, 10000);
}
