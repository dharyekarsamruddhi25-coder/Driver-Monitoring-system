from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional

from ..database import get_db
from ..models import MonitoringEvent, DailyStatistics
from ..schemas import StatisticsResponse, DailyStatisticsResponse

router = APIRouter(prefix="/statistics", tags=["Statistics"])


@router.get("/summary", response_model=StatisticsResponse)
def get_statistics_summary(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get overall statistics summary"""
    query = db.query(MonitoringEvent)
    
    # Default to last 30 days if no dates specified
    if not start_date:
        start_date = datetime.now() - timedelta(days=30)
    if not end_date:
        end_date = datetime.now()
    
    query = query.filter(
        MonitoringEvent.timestamp >= start_date,
        MonitoringEvent.timestamp <= end_date
    )
    
    total = query.count()
    
    drowsiness = query.filter(
        MonitoringEvent.event_type.ilike("%drowsiness%")
    ).count()
    
    distraction = query.filter(
        MonitoringEvent.event_type.ilike("%distraction%") |
        MonitoringEvent.event_type.ilike("%phone%")
    ).count()
    
    head_pose = query.filter(
        MonitoringEvent.event_type.ilike("%head%") |
        MonitoringEvent.event_type.ilike("%pose%")
    ).count()
    
    high_risk = query.filter(MonitoringEvent.risk_level == "high").count()
    medium_risk = query.filter(MonitoringEvent.risk_level == "medium").count()
    low_risk = query.filter(MonitoringEvent.risk_level == "low").count()
    
    return StatisticsResponse(
        total_events=total,
        drowsiness_events=drowsiness,
        distraction_events=distraction,
        head_pose_events=head_pose,
        high_risk=high_risk,
        medium_risk=medium_risk,
        low_risk=low_risk
    )


@router.get("/daily", response_model=list[DailyStatisticsResponse])
def get_daily_statistics(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """Get daily statistics for the specified number of days"""
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    
    # Query events grouped by date
    results = []
    current_date = start_date
    
    while current_date <= end_date:
        next_date = current_date + timedelta(days=1)
        
        day_events = db.query(MonitoringEvent).filter(
            MonitoringEvent.timestamp >= current_date,
            MonitoringEvent.timestamp < next_date
        )
        
        total = day_events.count()
        
        drowsiness = day_events.filter(
            MonitoringEvent.event_type.ilike("%drowsiness%")
        ).count()
        
        distraction = day_events.filter(
            MonitoringEvent.event_type.ilike("%distraction%") |
            MonitoringEvent.event_type.ilike("%phone%")
        ).count()
        
        head_pose = day_events.filter(
            MonitoringEvent.event_type.ilike("%head%")
        ).count()
        
        high_risk = day_events.filter(MonitoringEvent.risk_level == "high").count()
        medium_risk = day_events.filter(MonitoringEvent.risk_level == "medium").count()
        low_risk = day_events.filter(MonitoringEvent.risk_level == "low").count()
        
        results.append(DailyStatisticsResponse(
            date=current_date,
            total_events=total,
            drowsiness_events=drowsiness,
            distraction_events=distraction,
            head_pose_events=head_pose,
            high_risk_events=high_risk,
            medium_risk_events=medium_risk,
            low_risk_events=low_risk
        ))
        
        current_date = next_date
    
    return results


@router.get("/risk-distribution")
def get_risk_distribution(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Get risk level distribution"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(MonitoringEvent).filter(
        MonitoringEvent.timestamp >= start_date
    )
    
    total = query.count()
    if total == 0:
        return {
            "high": 0,
            "medium": 0,
            "low": 0,
            "high_percentage": 0,
            "medium_percentage": 0,
            "low_percentage": 0
        }
    
    high = query.filter(MonitoringEvent.risk_level == "high").count()
    medium = query.filter(MonitoringEvent.risk_level == "medium").count()
    low = query.filter(MonitoringEvent.risk_level == "low").count()
    
    return {
        "high": high,
        "medium": medium,
        "low": low,
        "high_percentage": round(high / total * 100, 2),
        "medium_percentage": round(medium / total * 100, 2),
        "low_percentage": round(low / total * 100, 2)
    }


@router.get("/event-types")
def get_event_type_distribution(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Get event type distribution"""
    start_date = datetime.now() - timedelta(days=days)
    
    query = db.query(MonitoringEvent).filter(
        MonitoringEvent.timestamp >= start_date
    )
    
    total = query.count()
    
    drowsiness = query.filter(
        MonitoringEvent.event_type.ilike("%drowsiness%")
    ).count()
    
    distraction = query.filter(
        MonitoringEvent.event_type.ilike("%distraction%") |
        MonitoringEvent.event_type.ilike("%phone%")
    ).count()
    
    head_pose = query.filter(
        MonitoringEvent.event_type.ilike("%head%")
    ).count()
    
    other = total - drowsiness - distraction - head_pose
    
    return {
        "drowsiness": drowsiness,
        "distraction": distraction,
        "head_pose": head_pose,
        "other": other,
        "total": total
    }
