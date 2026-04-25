from fastapi import APIRouter
import random
from datetime import datetime

from ..schemas import MonitoringStatus

router = APIRouter(prefix="/monitoring", tags=["Real-time Monitoring"])

# Simulated monitoring state
monitoring_state = {
    "active": False,
    "data": {
        "drowsiness": {"value": "Normal", "status": "safe", "probability": 0.15},
        "distraction": {"value": "None", "status": "safe", "type": None},
        "head_pose": {"value": "Forward", "status": "safe", "pitch": -2, "yaw": 1},
        "risk": {"value": "Low", "status": "safe", "level": 0.1},
        "ear": 0.28,
        "blink_frequency": 15
    }
}


@router.get("/status")
def get_monitoring_status():
    """Get current monitoring status and data"""
    return {
        "active": monitoring_state["active"],
        "data": monitoring_state["data"],
        "timestamp": datetime.now().isoformat()
    }


@router.post("/start")
def start_monitoring():
    """Start the monitoring system"""
    monitoring_state["active"] = True
    return {
        "message": "Monitoring started",
        "active": True,
        "timestamp": datetime.now().isoformat()
    }


@router.post("/stop")
def stop_monitoring():
    """Stop the monitoring system"""
    monitoring_state["active"] = False
    # Reset to safe defaults
    monitoring_state["data"] = {
        "drowsiness": {"value": "Normal", "status": "safe", "probability": 0.15},
        "distraction": {"value": "None", "status": "safe", "type": None},
        "head_pose": {"value": "Forward", "status": "safe", "pitch": -2, "yaw": 1},
        "risk": {"value": "Low", "status": "safe", "level": 0.1},
        "ear": 0.28,
        "blink_frequency": 15
    }
    return {
        "message": "Monitoring stopped",
        "active": False,
        "timestamp": datetime.now().isoformat()
    }


@router.get("/simulate")
def simulate_monitoring_data():
    """Simulate real-time monitoring data (for demo purposes)"""
    if not monitoring_state["active"]:
        return {
            "active": False,
            "message": "Monitoring is not active",
            "data": monitoring_state["data"]
        }
    
    random_val = random.random()
    data = monitoring_state["data"].copy()
    
    # Simulate drowsiness
    if random_val < 0.1:
        data["drowsiness"] = {
            "value": "Detected",
            "status": "warning",
            "probability": round(0.5 + random.random() * 0.4, 2)
        }
    else:
        data["drowsiness"] = {
            "value": "Normal",
            "status": "safe",
            "probability": round(random.random() * 0.3, 2)
        }
    
    # Simulate distraction
    if 0.85 < random_val < 0.9:
        data["distraction"] = {
            "value": "Phone Usage",
            "status": "warning",
            "type": "phone"
        }
    elif random_val > 0.95:
        data["distraction"] = {
            "value": "Looking Away",
            "status": "warning",
            "type": "attention"
        }
    else:
        data["distraction"] = {
            "value": "None",
            "status": "safe",
            "type": None
        }
    
    # Simulate head pose
    pitch = round(-2 + (random.random() - 0.5) * 8, 1)
    yaw = round(1 + (random.random() - 0.5) * 12, 1)
    
    if abs(yaw) > 15 or abs(pitch) > 20:
        data["head_pose"] = {
            "value": "Deviated",
            "status": "warning",
            "pitch": pitch,
            "yaw": yaw
        }
    else:
        data["head_pose"] = {
            "value": "Forward",
            "status": "safe",
            "pitch": pitch,
            "yaw": yaw
        }
    
    # Calculate risk level
    risk_score = 0
    if data["drowsiness"]["status"] == "warning":
        risk_score += 0.4
    if data["distraction"]["status"] == "warning":
        risk_score += 0.3
    if data["head_pose"]["status"] == "warning":
        risk_score += 0.2
    
    if risk_score >= 0.6:
        data["risk"] = {"value": "High", "status": "danger", "level": round(risk_score, 2)}
    elif risk_score >= 0.3:
        data["risk"] = {"value": "Medium", "status": "warning", "level": round(risk_score, 2)}
    else:
        data["risk"] = {"value": "Low", "status": "safe", "level": round(risk_score, 2)}
    
    # Update EAR and blink frequency
    data["ear"] = round(0.25 + random.random() * 0.1, 2)
    data["blink_frequency"] = round(12 + random.random() * 8, 1)
    
    # Update state
    monitoring_state["data"] = data
    
    return {
        "active": True,
        "data": data,
        "timestamp": datetime.now().isoformat()
    }
