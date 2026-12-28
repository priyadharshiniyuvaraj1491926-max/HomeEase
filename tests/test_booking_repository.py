from bookings import repository


def test_create_and_get_booking(client):
    with client.application.app_context():
        booking = repository.create_booking(
            1,
            "Test Customer",
            "test@example.com",
            "2027-01-10T10:00:00+05:30",
        )

        assert booking is not None
        assert booking["service_id"] == 1
        assert booking["customer_name"] == "Test Customer"
        assert booking["status"] == "pending"


def test_list_customer_bookings(client):
    with client.application.app_context():
        from database import get_db
        get_db().execute("INSERT INTO users (name, email, password_hash) VALUES ('T', 'test@example.com', 'x')")
        repository.create_booking(
            1,
            "Test Customer",
            "test@example.com",
            "2027-01-10T10:00:00+05:30",
            user_id=1,
        )

        bookings = repository.list_customer_bookings(1)

        assert len(bookings) == 1
        assert bookings[0]["service_name"] is not None


def test_cancel_pending_booking(client):
    with client.application.app_context():
        booking = repository.create_booking(
            1,
            "Test Customer",
            "test@example.com",
            "2027-01-10T10:00:00+05:30",
        )

        assert repository.cancel_booking(booking["id"]) is True

        updated = repository.get_booking_by_id(booking["id"])
        assert updated["status"] == "cancelled"


def test_cannot_cancel_completed_booking(client):
    with client.application.app_context():
        booking = repository.create_booking(
            1,
            "Test Customer",
            "test@example.com",
            "2027-01-10T10:00:00+05:30",
        )

        repository.get_db if False else None

        from database import get_db
        get_db().execute(
            "UPDATE bookings SET status = 'completed' WHERE id = ?",
            (booking["id"],),
        )
        get_db().commit()

        assert repository.cancel_booking(booking["id"]) is False