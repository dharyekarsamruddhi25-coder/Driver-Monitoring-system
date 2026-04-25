from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any

from ..database import get_db
from ..models import SystemSettings
from ..schemas import SettingCreate, SettingResponse, SettingsUpdate

router = APIRouter(prefix="/settings", tags=["Settings"])

# Default settings
DEFAULT_SETTINGS = {
    "drowsiness_threshold": "0.25",
    "blink_threshold": "3",
    "yawn_threshold": "0.6",
    "head_pose_threshold": "15.0",
    "alert_sound_enabled": "true",
    "alert_volume": "80",
    "monitoring_interval": "2000",
    "auto_start_monitoring": "false"
}


@router.get("/", response_model=Dict[str, Any])
def get_all_settings(db: Session = Depends(get_db)):
    """Get all system settings"""
    settings = db.query(SystemSettings).all()
    
    # Start with defaults
    result = DEFAULT_SETTINGS.copy()
    
    # Override with database values
    for setting in settings:
        result[setting.setting_key] = setting.setting_value
    
    # Convert string values to appropriate types
    return {
        "drowsiness_threshold": float(result["drowsiness_threshold"]),
        "blink_threshold": int(result["blink_threshold"]),
        "yawn_threshold": float(result["yawn_threshold"]),
        "head_pose_threshold": float(result["head_pose_threshold"]),
        "alert_sound_enabled": result["alert_sound_enabled"].lower() == "true",
        "alert_volume": int(result["alert_volume"]),
        "monitoring_interval": int(result["monitoring_interval"]),
        "auto_start_monitoring": result["auto_start_monitoring"].lower() == "true"
    }


@router.put("/", response_model=Dict[str, Any])
def update_settings(settings: SettingsUpdate, db: Session = Depends(get_db)):
    """Update system settings"""
    settings_dict = settings.model_dump(exclude_none=True)
    
    for key, value in settings_dict.items():
        existing = db.query(SystemSettings).filter(
            SystemSettings.setting_key == key
        ).first()
        
        if existing:
            existing.setting_value = str(value)
        else:
            new_setting = SystemSettings(
                setting_key=key,
                setting_value=str(value)
            )
            db.add(new_setting)
    
    db.commit()
    
    # Return updated settings
    return get_all_settings(db)


@router.get("/{key}")
def get_setting(key: str, db: Session = Depends(get_db)):
    """Get a specific setting by key"""
    setting = db.query(SystemSettings).filter(
        SystemSettings.setting_key == key
    ).first()
    
    if setting:
        return {"key": setting.setting_key, "value": setting.setting_value}
    
    # Return default if exists
    if key in DEFAULT_SETTINGS:
        return {"key": key, "value": DEFAULT_SETTINGS[key]}
    
    raise HTTPException(status_code=404, detail="Setting not found")


from pydantic import BaseModel

class SingleSettingUpdate(BaseModel):
    value: str

@router.put("/{key}")
def set_setting(key: str, payload: SingleSettingUpdate, db: Session = Depends(get_db)):
    """Set a specific setting"""
    value = payload.value
    existing = db.query(SystemSettings).filter(
        SystemSettings.setting_key == key
    ).first()
    
    if existing:
        existing.setting_value = value
    else:
        new_setting = SystemSettings(setting_key=key, setting_value=value)
        db.add(new_setting)
    
    db.commit()
    return {"key": key, "value": value}


@router.post("/reset")
def reset_settings(db: Session = Depends(get_db)):
    """Reset all settings to defaults"""
    db.query(SystemSettings).delete()
    db.commit()
    return {"message": "Settings reset to defaults", "settings": DEFAULT_SETTINGS}
