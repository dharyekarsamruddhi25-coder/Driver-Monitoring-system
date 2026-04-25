from .events import router as events_router
from .access_requests import router as access_requests_router
from .statistics import router as statistics_router
from .settings import router as settings_router
from .monitoring import router as monitoring_router

__all__ = [
    "events_router",
    "access_requests_router",
    "statistics_router",
    "settings_router",
    "monitoring_router"
]
