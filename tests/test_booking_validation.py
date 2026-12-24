from datetime import datetime, timezone

import pytest

from bookings.validation import (
    validate_service_id,
    validate_scheduled_at,
    validate_booking_request,
)


def test_valid_service_id():
    assert validate_service_id("5") == 5


@pytest.mark.parametrize("value", [0, -1, "abc", None, True])
def test_invalid_service_id(value):
    with pytest.raises(ValueError):
        validate_service_id(value)


def test_valid_future_booking_time():
    now = datetime(2027, 1, 1, 10, 0, tzinfo=timezone.utc)
    result = validate_scheduled_at("2027-01-02T10:00:00+00:00", now)
    assert result > now


def test_reject_past_booking_time():
    now = datetime(2027, 1, 2, 10, 0, tzinfo=timezone.utc)
    with pytest.raises(ValueError):
        validate_scheduled_at("2027-01-01T10:00:00+00:00", now)


def test_reject_booking_time_without_timezone():
    with pytest.raises(ValueError):
        validate_scheduled_at("2027-01-03T10:00:00")


def test_reject_invalid_booking_time():
    with pytest.raises(ValueError):
        validate_scheduled_at("invalid-date")


def test_valid_booking_request():
    now = datetime(2027, 1, 1, 10, 0, tzinfo=timezone.utc)
    result = validate_booking_request(
        {
            "service_id": "5",
            "scheduled_at": "2027-01-02T10:00:00+00:00",
        },
        now,
    )
    assert result["service_id"] == 5
    assert result["scheduled_at"] > now


def test_reject_non_object_booking_request():
    with pytest.raises(ValueError):
        validate_booking_request([], datetime.now(timezone.utc))


def test_reject_booking_request_without_service_id():
    with pytest.raises(ValueError):
        validate_booking_request(
            {"scheduled_at": "2027-01-02T10:00:00+00:00"},
            datetime(2027, 1, 1, tzinfo=timezone.utc),
        )

def test_valid_booking_request_with_active_service():
    now = datetime(2027, 1, 1, 10, 0, tzinfo=timezone.utc)

    result = validate_booking_request(
        {
            "service_id": "5",
            "scheduled_at": "2027-01-02T10:00:00+00:00",
        },
        now,
        service_lookup=lambda service_id: {"id": service_id},
    )

    assert result["service_id"] == 5


def test_reject_booking_request_with_unavailable_service():
    now = datetime(2027, 1, 1, 10, 0, tzinfo=timezone.utc)

    with pytest.raises(ValueError, match="Selected service is unavailable"):
        validate_booking_request(
            {
                "service_id": "9999",
                "scheduled_at": "2027-01-02T10:00:00+00:00",
            },
            now,
            service_lookup=lambda service_id: None,
        )