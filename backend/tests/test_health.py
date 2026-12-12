"""Tests for service metadata, database health checks, and locality boundaries."""

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.core.locality import get_pilot_locality, is_within_pilot_bounds
from app.db.session import get_db
from app.main import app

client = TestClient(app)


class _BrokenSession:
    """Minimal mock session that raises a SQLAlchemy connection error."""

    def execute(self, *_args, **_kwargs):
        raise OperationalError("SELECT 1", {}, Exception("connection refused"))


def test_read_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == "civicbridge-api"
    assert payload["title"] == "CivicBridge API"
    assert payload["status"] == "running"


def test_health_check_connected() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["service"] == "civicbridge-api"
    assert payload["database"] == "connected"


def test_health_check_db_unreachable_returns_503() -> None:
    def _override_broken_db():
        yield _BrokenSession()

    app.dependency_overrides[get_db] = _override_broken_db
    try:
        response = client.get("/health")
        assert response.status_code == 503
        payload = response.json()
        assert payload["database"] == "unreachable"
    finally:
        app.dependency_overrides.clear()


def test_locality_endpoint_returns_valid_structure() -> None:
    response = client.get("/locality")
    assert response.status_code == 200
    payload = response.json()

    assert isinstance(payload["name"], str) and len(payload["name"]) > 0
    assert payload["default_zoom"] == 15
    assert set(payload["center"].keys()) == {"lat", "lng"}
    assert set(payload["bounds"].keys()) == {"min_lat", "max_lat", "min_lng", "max_lng"}
    assert payload["bounds"]["min_lat"] < payload["center"]["lat"] < payload["bounds"]["max_lat"]
    assert payload["bounds"]["min_lng"] < payload["center"]["lng"] < payload["bounds"]["max_lng"]
    assert payload["zones"] == [
        "Central Avenue",
        "North Residential",
        "South Residential",
        "East Market Zone",
        "West Civic Sector",
    ]


def test_is_within_pilot_bounds() -> None:
    locality = get_pilot_locality()
    center_lat = locality["center"]["lat"]
    center_lng = locality["center"]["lng"]

    assert is_within_pilot_bounds(center_lat, center_lng) is True
    assert is_within_pilot_bounds(center_lat + 5.0, center_lng + 5.0) is False
