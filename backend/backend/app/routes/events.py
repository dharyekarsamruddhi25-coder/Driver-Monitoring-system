from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import Optional
from datetime import datetime, timedelta

from ..database import get_db
from ..models import MonitoringEvent
from ..schemas import MonitoringEventCreate, MonitoringEventResponse, MonitoringEventList

router = APIRouter(prefix="/events", tags=["Monitoring Events"])


@router.post("/", response_model=MonitoringEventResponse)
def create_event(event: MonitoringEventCreate, db: Session = Depends(get_db)):
    """Create a new monitoring event"""
    event_data = event.model_dump()
    # Normalize risk_level and event_type to lowercase so filters work correctly
    if event_data.get("risk_level"):
        event_data["risk_level"] = event_data["risk_level"].lower()
    
    db_event = MonitoringEvent(**event_data)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


@router.get("/", response_model=MonitoringEventList)
def get_events(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    risk_level: Optional[str] = None,
    event_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get monitoring events with pagination and filters"""
    query = db.query(MonitoringEvent)
    
    # Apply filters
    if risk_level:
        query = query.filter(MonitoringEvent.risk_level == risk_level.lower())
    if event_type:
        query = query.filter(MonitoringEvent.event_type.ilike(f"%{event_type}%"))
    if start_date:
        query = query.filter(MonitoringEvent.timestamp >= start_date)
    if end_date:
        query = query.filter(MonitoringEvent.timestamp <= end_date)
    
    # Get total count
    total = query.count()
    
    # Calculate pages
    pages = (total + limit - 1) // limit
    
    # Apply pagination
    events = query.order_by(desc(MonitoringEvent.timestamp))\
                  .offset((page - 1) * limit)\
                  .limit(limit)\
                  .all()
    
    return MonitoringEventList(
        events=events,
        total=total,
        page=page,
        pages=pages
    )


@router.get("/recent", response_model=list[MonitoringEventResponse])
def get_recent_events(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """Get most recent monitoring events"""
    events = db.query(MonitoringEvent)\
               .order_by(desc(MonitoringEvent.timestamp))\
               .limit(limit)\
               .all()
    return events


@router.get("/{event_id}", response_model=MonitoringEventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    """Get a specific monitoring event by ID"""
    event = db.query(MonitoringEvent).filter(MonitoringEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@router.delete("/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db)):
    """Delete a monitoring event"""
    event = db.query(MonitoringEvent).filter(MonitoringEvent.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    return {"message": "Event deleted successfully"}


@router.delete("/")
def clear_events(
    before_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Clear events, optionally before a specific date"""
    query = db.query(MonitoringEvent)
    if before_date:
        query = query.filter(MonitoringEvent.timestamp < before_date)
    
    count = query.count()
    query.delete()
    db.commit()
    
    return {"message": f"Deleted {count} events"}
