ALLOWED_TRANSITIONS = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"in_progress", "cancelled"},
    "in_progress": {"completed"},
    "completed": set(),
    "cancelled": set(),
}


def validate_status_transition(current_status, new_status):
    current = current_status.strip().lower()
    new = new_status.strip().lower()

    if current not in ALLOWED_TRANSITIONS:
        raise ValueError("Invalid current booking status.")

    if new not in ALLOWED_TRANSITIONS[current]:
        raise ValueError(
            f"Transition from {current} to {new} is not allowed."
        )

    return new


def validate_cancellation(current_status):
    status = current_status.strip().lower()

    if status not in {"pending", "confirmed"}:
        raise ValueError("This booking cannot be cancelled.")

    return "cancelled"