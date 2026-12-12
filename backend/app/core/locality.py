"""Configurable single-locality pilot boundaries and generic sub-zones."""

from app.core.config import settings

PILOT_ZONES: tuple[str, ...] = (
    "Central Avenue",
    "North Residential",
    "South Residential",
    "East Market Zone",
    "West Civic Sector",
)


def get_pilot_locality() -> dict:
    """Return the active pilot locality configuration, bounding box, and sub-zones."""
    center_lat = settings.PILOT_CENTER_LAT
    center_lng = settings.PILOT_CENTER_LNG
    half_span = abs(settings.PILOT_HALF_SPAN_DEG)

    return {
        "name": settings.PILOT_LOCALITY_NAME,
        "center": {
            "lat": center_lat,
            "lng": center_lng,
        },
        "default_zoom": 15,
        "bounds": {
            "min_lat": round(center_lat - half_span, 6),
            "max_lat": round(center_lat + half_span, 6),
            "min_lng": round(center_lng - half_span, 6),
            "max_lng": round(center_lng + half_span, 6),
        },
        "zones": list(PILOT_ZONES),
    }


def is_within_pilot_bounds(lat: float, lng: float) -> bool:
    """Verify whether a coordinate falls inside the configured pilot bounding box."""
    bounds = get_pilot_locality()["bounds"]
    return (
        bounds["min_lat"] <= lat <= bounds["max_lat"]
        and bounds["min_lng"] <= lng <= bounds["max_lng"]
    )
