import pytest

from bookings.lifecycle import (
    validate_status_transition,
    validate_cancellation,
)


@pytest.mark.parametrize(
    "current, new",
    [
        ("pending", "confirmed"),
        ("pending", "cancelled"),
        ("confirmed", "in_progress"),
        ("confirmed", "cancelled"),
        ("in_progress", "completed"),
    ],
)
def test_valid_status_transitions(current, new):
    assert validate_status_transition(current, new) == new


@pytest.mark.parametrize(
    "current, new",
    [
        ("pending", "completed"),
        ("confirmed", "pending"),
        ("in_progress", "cancelled"),
        ("completed", "cancelled"),
        ("cancelled", "confirmed"),
    ],
)
def test_invalid_status_transitions(current, new):
    with pytest.raises(ValueError):
        validate_status_transition(current, new)


@pytest.mark.parametrize("status", ["pending", "confirmed"])
def test_valid_cancellation(status):
    assert validate_cancellation(status) == "cancelled"


@pytest.mark.parametrize(
    "status",
    ["in_progress", "completed", "cancelled"],
)
def test_invalid_cancellation(status):
    with pytest.raises(ValueError):
        validate_cancellation(status)