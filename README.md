# SafeDriveAlert2 System 🚗👁️

A real-time AI computer-vision web application that monitors driver behavior to keep the roads safe. It detects **drowsiness**, **head pose distraction**, and emits multi-tiered voice/beep alerts. 

By utilizing MediaPipe's Face Landmarker, FastAPI, and vanilla JS, this robust full-stack project gives instant feedback directly to the driver's browser.

---

## ⚡ Super Simple Startup! (1-Click Method)

We have created an automated launcher script so you do not have to open multiple terminals!

**For Windows Users:**
1. Just double-click the **`start.bat`** file in this folder.
2. It will automatically load the Machine Learning Server, the Database Backend, and the Web Interface.
3. Your browser will instantly pop open to the Dashboard.

> **Note:** Keep the 3 black command windows open while you are using the app! Close them when you are done driving.

---

## 🛠️ Manual Startup (For Devs)

If you prefer to manually run the modules (or if you are not on Windows), you need **3 separate terminal windows** open running concurrently:

### Terminal 1: FastAPI Database Backend
Manages the events, settings, and historical monitoring logs. Runs on `localhost:8000`.
```bash
cd backend/backend
venv\Scripts\activate
python run.py
```

### Terminal 2: AI Machine Learning Server
Runs the computer vision logic on your webcam and streams the status. Runs on `localhost:8765`.
```bash
cd backend/backend
venv\Scripts\activate
python app/ml_server.py
```

### Terminal 3: Frontend Web Interface
Hosts the dashboard for the driver to interact with the system.
```bash
cd frontend
python -m http.server 5500
```
Then, open your web browser and go to `http://localhost:5500`

---

## 📂 Project Structure Overview

- **`backend/backend/app/ml_server.py`**: The brains. Tracks eye-aspect ratio (EAR) and head yaw/pitch, deploying voice/beep alerts upon danger.
- **`backend/backend/app/main.py`**: The spine. Runs the FastAPI layer handling sqlite database operations.
- **`frontend/`**: The face. Simple, lightweight HTML/JS/CSS client parsing live webcam feeds via WebSocket.

---

## ✅ Compatibility & Requirements

- **Python**: Latest Python 3.13 Compatible ✅
- **Browsers**: Chrome, Edge, Safari, Firefox
- Webcam hardware required for functioning Machine Learning features.
