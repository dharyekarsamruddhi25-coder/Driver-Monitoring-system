from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional

from ..database import get_db
from ..models import AccessRequest
from ..schemas import AccessRequestCreate, AccessRequestResponse, AccessRequestUpdate

router = APIRouter(prefix="/access-requests", tags=["Access Requests"])


@router.post("/", response_model=AccessRequestResponse)
def create_access_request(request: AccessRequestCreate, db: Session = Depends(get_db)):
    """Submit a new access request"""
    db_request = AccessRequest(**request.model_dump())
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request


@router.get("/", response_model=list[AccessRequestResponse])
def get_access_requests(
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get all access requests with optional filtering"""
    query = db.query(AccessRequest)
    
    if status:
        query = query.filter(AccessRequest.status == status)
    
    requests = query.order_by(desc(AccessRequest.created_at))\
                    .offset((page - 1) * limit)\
                    .limit(limit)\
                    .all()
    return requests


@router.get("/{request_id}", response_model=AccessRequestResponse)
def get_access_request(request_id: int, db: Session = Depends(get_db)):
    """Get a specific access request by ID"""
    request = db.query(AccessRequest).filter(AccessRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Access request not found")
    return request


@router.patch("/{request_id}", response_model=AccessRequestResponse)
def update_access_request(
    request_id: int,
    update: AccessRequestUpdate,
    db: Session = Depends(get_db)
):
    """Update an access request status"""
    request = db.query(AccessRequest).filter(AccessRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Access request not found")
    
    if update.status not in ["pending", "approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status value")
    
    request.status = update.status
    db.commit()
    db.refresh(request)
    return request


@router.delete("/{request_id}")
def delete_access_request(request_id: int, db: Session = Depends(get_db)):
    """Delete an access request"""
    request = db.query(AccessRequest).filter(AccessRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Access request not found")
    
    db.delete(request)
    db.commit()
    return {"message": "Access request deleted successfully"}
