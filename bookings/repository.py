from database import get_db


def create_booking(service_id, customer_name, customer_email, scheduled_at):
    db = get_db()

    cursor = db.execute(
        """
        INSERT INTO bookings (
            service_id, customer_name, customer_email, scheduled_at
        )
        VALUES (?, ?, ?, ?)
        """,
        (service_id, customer_name, customer_email, scheduled_at),
    )

    db.commit()
    return get_booking_by_id(cursor.lastrowid)


def get_booking_by_id(booking_id):
    return get_db().execute(
        """
        SELECT b.id, b.service_id, b.customer_name,
               b.customer_email, b.scheduled_at, b.status,
               b.created_at, s.name AS service_name
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        WHERE b.id = ?
        """,
        (booking_id,),
    ).fetchone()


def list_customer_bookings(customer_email):
    return get_db().execute(
        """
        SELECT b.id, b.service_id, b.customer_name,
               b.customer_email, b.scheduled_at, b.status,
               b.created_at, s.name AS service_name
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        WHERE b.customer_email = ?
        ORDER BY b.created_at DESC
        """,
        (customer_email,),
    ).fetchall()


def cancel_booking(booking_id):
    db = get_db()

    cursor = db.execute(
        """
        UPDATE bookings
        SET status = 'cancelled'
        WHERE id = ?
          AND status IN ('pending', 'confirmed')
        """,
        (booking_id,),
    )

    db.commit()
    return cursor.rowcount == 1