from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List


# Monitoring Event Schemas
class MonitoringEventBase(BaseModel):
    event_type: str
    risk_level: str
    details: Optional[str] = None
    duration: Optional[str] = None
    ear_value: Optional[float] = None
    blink_frequency: Optional[float] = None
    head_pitch: Optional[float] = None
    head_yaw: Optional[float] = None
    driver_id: Optional[str] = None
    vehicle_id: Optional[str] = None


class MonitoringEventCreate(MonitoringEventBase):
    pass


class MonitoringEventResponse(MonitoringEventBase):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True


class MonitoringEventList(BaseModel):
    events: List[MonitoringEventResponse]
    total: int
    page: int
    pages: int


# Access Request Schemas
class AccessRequestBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=200)
    organization: str = Field(..., min_length=2, max_length=200)
    email: EmailStr
    phone: Optional[str] = None
    use_case: str
    vehicle_count: Optional[str] = None
    additional_info: Optional[str] = None


class AccessRequestCreate(AccessRequestBase):
    pass


class AccessRequestResponse(AccessRequestBase):
    id: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AccessRequestUpdate(BaseModel):
    status: str


# Statistics Schemas
class StatisticsResponse(BaseModel):
    total_events: int
    drowsiness_events: int
    distraction_events: int
    head_pose_events: int
    high_risk: int
    medium_risk: int
    low_risk: int
    detection_accuracy: float = 98.5
    response_time: float = 0.15


class DailyStatisticsResponse(BaseModel):
    date: datetime
    total_events: int
    drowsiness_events: int
    distraction_events: int
    head_pose_events: int
    high_risk_events: int
    medium_risk_events: int
    low_risk_events: int

    class Config:
        from_attributes = True


# Settings Schemas
class SettingBase(BaseModel):
    setting_key: str
    setting_value: Optional[str] = None
    description: Optional[str] = None


class SettingCreate(SettingBase):
    pass


class SettingResponse(SettingBase):
    id: int
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SettingsUpdate(BaseModel):
    drowsiness_threshold: Optional[float] = 0.25
    blink_threshold: Optional[int] = 3
    yawn_threshold: Optional[float] = 0.6
    head_pose_threshold: Optional[float] = 15.0
    alert_sound_enabled: Optional[bool] = True
    alert_volume: Optional[int] = 80


# Real-time Monitoring Status
class MonitoringStatus(BaseModel):
    drowsiness: dict
    distraction: dict
    head_pose: dict
    risk: dict
    ear: float
    blink_frequency: float
