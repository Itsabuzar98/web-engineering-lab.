CREATE TABLE slots (
    id SERIAL PRIMARY KEY,
    day TEXT NOT NULL UNIQUE,
    start TEXT NOT NULL,
    "end" TEXT NOT NULL,
    room TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    CONSTRAINT capacity_positive CHECK (capacity > 0)
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    slot_id INTEGER NOT NULL,
    student TEXT NOT NULL,
    CONSTRAINT fk_booking_slot
        FOREIGN KEY (slot_id) REFERENCES slots(id),
    CONSTRAINT one_booking_per_student
        UNIQUE (slot_id, student)
);

CREATE TABLE feedback (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
