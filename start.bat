@echo off
echo ==================================================
echo         SafeDriveAlert2 - Startup Script
echo ==================================================
echo.
echo Starting FastAPI Backend (Port 8000)...
start "FastAPI Backend" cmd /k "cd backend\backend && call venv\Scripts\activate && python run.py"

echo Starting ML Server (Port 8765)...
start "ML WebSocket Server" cmd /k "cd backend\backend && call venv\Scripts\activate && python app\ml_server.py"

echo Starting Frontend Server (Port 5500)...
start "Frontend Server" cmd /k "cd frontend && python -m http.server 5500"

echo.
echo ==================================================
echo All services are starting! 
echo Please wait 3 seconds while they boot up...
echo ==================================================
timeout /t 3 /nobreak >nul

echo Opening your browser to the Dashboard...
start http://localhost:5500

echo Done! Keep the 3 terminal windows open while using the app.
pause
