
##  Method 1: One-Click Startup (Windows)

The easiest way to run the project on Windows:

```bash
# Simply double-click the start.bat file in the project root
start.bat
```

**What it does:**
- Automatically starts all 3 required services
- Opens your browser to the dashboard
- Keep the 3 terminal windows open while using the app

---

##  Method 2: Manual Startup (3 Separate Terminals)

You need to run **3 separate terminal windows** concurrently:

### Terminal 1: FastAPI Database Backend (Port 8000)
Manages events, settings, and historical monitoring logs.

```bash
cd d:\test\SafeDriveAlert2\backend\backend
venv\Scripts\activate
python run.py
```

### Terminal 2: AI Machine Learning Server (Port 8765)
Runs computer vision logic on your webcam and streams status via WebSocket.

```bash
cd d:\test\SafeDriveAlert2\backend\backend
venv\Scripts\activate
python app\ml_server.py
```

### Terminal 3: Frontend Web Interface (Port 5500)
Hosts the dashboard for the driver to interact with the system.

```bash
cd d:\test\SafeDriveAlert2\frontend
python -m http.server 5500
```

After starting all 3 services, open your web browser and go to:
```
http://localhost:5500
```

---

##  Prerequisites & Setup

### Python Dependencies
Before running, ensure dependencies are installed:

```bash
cd d:\test\SafeDriveAlert2\backend\backend
venv\Scripts\activate
pip install -r requirements.txt
```

**Note:** The `ml_server.py` uses additional packages that may need to be installed:
```bash
pip install websockets opencv-python mediapipe pyttsx3 numpy
```

---

## 🔧 Port Configuration

| Service | Port | Purpose |
|---------|------|---------|
| FastAPI Backend | 8000 | Database & API operations |
| ML WebSocket Server | 8765 | AI/Computer Vision processing |
| Frontend Web Server | 5500 | User interface/dashboard |

---

##  System Requirements

- **Python**: Python 3.13 or compatible version
- **Webcam**: Required for ML features
- **Browser**: Chrome, Edge, Safari, or Firefox
- **OS**: Windows (for `start.bat`), but manual method works cross-platform

---

##  Project Structure

```
SafeDriveAlert2/
├── backend/backend/
│   ├── app/
│   │   ├── main.py          # FastAPI backend (Port 8000)
│   │   ├── ml_server.py     # ML WebSocket server (Port 8765)
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── schemas/         # Pydantic schemas
│   │   └── face_landmarker.task  # MediaPipe model
│   ├── requirements.txt
│   └── run.py               # Backend launcher
├── frontend/
│   ├── index.html           # Main entry point
│   ├── dashboard.html       # Driver dashboard
│   ├── monitoring.html      # Live monitoring page
│   ├── css/                 # Styles
│   ├── js/                  # JavaScript modules
│   └── images/              # UI images
├── start.bat                # Windows auto-launcher
└── README.md
```

---

##  Quick Reference Commands

### Start Everything (Windows)
```bash
start.bat
```

### Start Backend Only
```bash
cd d:\test\SafeDriveAlert2\backend\backend && venv\Scripts\activate && python run.py
```

### Start ML Server Only
```bash
cd d:\test\SafeDriveAlert2\backend\backend && venv\Scripts\activate && python app\ml_server.py
```

### Start Frontend Only
```bash
cd d:\test\SafeDriveAlert2\frontend && python -m http.server 5500
```

### Access Application
```
http://localhost:5500
```

---

## 

1. **Keep all 3 terminals open** while using the application
2. **Webcam access** will be requested when ML server starts
3. **Voice alerts** require audio output to be enabled
4. **Close terminals** when done to stop all services
5. If ports are in use, you may need to change the port numbers in the respective files
