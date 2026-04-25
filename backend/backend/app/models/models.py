from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Boolean
from sqlalchemy.sql import func
from ..database import Base


class MonitoringEvent(Base):
    """Model for storing monitoring events/alerts"""
    __tablename__ = "monitoring_events"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    event_type = Column(String(100), nullable=False)  # drowsiness, distraction, head_pose
    risk_level = Column(String(20), nullable=False)  # low, medium, high
    details = Column(Text, nullable=True)
    duration = Column(String(20), nullable=True)
    ear_value = Column(Float, nullable=True)  # Eye Aspect Ratio
    blink_frequency = Column(Float, nullable=True)
    head_pitch = Column(Float, nullable=True)
    head_yaw = Column(Float, nullable=True)
    driver_id = Column(String(50), nullable=True)
    vehicle_id = Column(String(50), nullable=True)


class AccessRequest(Base):
    """Model for storing access/demo requests"""
    __tablename__ = "access_requests"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(200), nullable=False)
    organization = Column(String(200), nullable=False)
    email = Column(String(200), nullable=False)
    phone = Column(String(50), nullable=True)
    use_case = Column(String(100), nullable=False)
    vehicle_count = Column(String(50), nullable=True)
    additional_info = Column(Text, nullable=True)
    status = Column(String(50), default="pending")  # pending, approved, rejected
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class SystemSettings(Base):
    """Model for storing system settings"""
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    setting_key = Column(String(100), unique=True, nullable=False)
    setting_value = Column(Text, nullable=True)
    description = Column(Text, nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class DailyStatistics(Base):
    """Model for storing daily aggregated statistics"""
    __tablename__ = "daily_statistics"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime(timezone=True), nullable=False)
    total_events = Column(Integer, default=0)
    drowsiness_events = Column(Integer, default=0)
    distraction_events = Column(Integer, default=0)
    head_pose_events = Column(Integer, default=0)
    high_risk_events = Column(Integer, default=0)
    medium_risk_events = Column(Integer, default=0)
    low_risk_events = Column(Integer, default=0)
    avg_ear = Column(Float, nullable=True)
    avg_blink_frequency = Column(Float, nullable=True)
