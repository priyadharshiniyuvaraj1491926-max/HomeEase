from datetime import datetime, timezone

import pytest

from bookings.validation import validate_scheduled_at, validate_service_id


@pytest.mark.parametrize("value", [None, "", "abc", 0, -1, True])
def test_service_id_rejects_invalid_values(value):
    with pytest.raises(ValueError):
        validate_service_id(value)


def test_service_id_accepts_positive_integer_string():
    assert validate_service_id("12") == 12


def test_scheduled_at_rejects_missing_timezone():
    with pytest.raises(ValueError, match="timezone"):
        validate_scheduled_at("2030-01-01T10:00:00", now=datetime(2029, 1, 1, tzinfo=timezone.utc))


def test_scheduled_at_rejects_past_datetime():
    with pytest.raises(ValueError, match="future"):
        validate_scheduled_at("2020-01-01T10:00:00+00:00", now=datetime(2025, 1, 1, tzinfo=timezone.utc))
