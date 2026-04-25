// Settings page speed limit handler
document.addEventListener('DOMContentLoaded', function() {
    const speedLimitInput = document.getElementById("speedLimit");
    if (speedLimitInput) {
        speedLimitInput.addEventListener("change", function () {
            if (window.CONFIG) {
                window.CONFIG.speedLimit = parseInt(this.value);
            }
        });
    }
});
