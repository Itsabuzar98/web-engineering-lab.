# Database Lab Notes

## Task 3 — Testing Database Constraints

| Test | Result | Constraint |
|---|---|---|
| Booking for slot 999 | Rejected | fk_booking_slot |
| Ali books Friday | Saved | None |
| Ali books Friday again | Rejected | one_booking_per_student |
| Slot with capacity 0 | Rejected | capacity_positive |

### Constraint explanations

1. fk_booking_slot:
   Ensures every booking references an existing slot.

2. one_booking_per_student:
   Prevents a student from booking the same slot twice.

3. capacity_positive:
   Ensures slot capacity is greater than zero.

### Conclusion

All four tests executed successfully.
PostgreSQL rejected the three invalid writes
and accepted the valid booking.
## Task 4 — Transactions and Booking Capacity

### Part 1: Monday seat check

- Sara successfully booked Monday (1 of 2 seats).
- Omar successfully booked Monday (2 of 2 seats).
- Zain was refused because Monday was full.

### Part 2: Group booking and rollback

- Hina's booking was inserted into Wednesday.
- Zara's booking was inserted into Wednesday.
- Bilal's booking failed because slot ID 999 does not exist.
- PostgreSQL rolled back the entire transaction.
- Wednesday bookings saved: 0.

### Explanation of rollback

A transaction groups multiple database operations together.
All operations must succeed before COMMIT saves the changes.

Bilal's booking violated the foreign key constraint because
slot 999 does not exist. Therefore, the transaction was
rolled back, undoing Hina's and Zara's earlier insertions.

This demonstrates the all-or-nothing property of transactions.

## Task 5 — EXPLAIN ANALYZE and Indexes

Test data: 20,000 feedback records.

### Before creating the index

Query:
SELECT * FROM feedback WHERE name = 'Student 12345';

Query plan:
Seq Scan on feedback

Actual execution time: 4.803 ms
Planning time: 0.114 ms
Rows removed by filter: 19,999

### After creating the index

Index:
feedback_name_idx ON feedback(name)

Query plan:
Index Scan using feedback_name_idx

Actual execution time: 0.153 ms
Planning time: 1.219 ms
Index searches: 1

### Comparison

Before indexing, PostgreSQL used a sequential scan
and removed 19,999 rows while searching.

After indexing, PostgreSQL used feedback_name_idx
to locate the matching record.

Measured execution time decreased from 4.803 ms
to 0.153 ms, approximately 96.8% lower.

Conclusion:
An index can significantly improve lookup performance
when searching a table by an indexed column.

## Task 6 — N+1 Query Problem

### Version A: N+1 queries

- One query retrieves all five slots.
- Five additional queries retrieve bookings for each slot.
- Total: 6 queries.

### Version B: Optimized query

- Uses LEFT JOIN between slots and bookings.
- Uses COUNT(b.id) and GROUP BY s.id.
- Retrieves all slots and booking counts together.
- Total: 1 query.

### Results

| Slot | Bookings |
|---|---:|
| Monday | 2 |
| Tuesday | 0 |
| Wednesday | 0 |
| Thursday | 0 |
| Friday | 1 |

Both approaches returned the same data.
The optimized approach reduced database queries from
6 to 1, eliminating unnecessary repeated queries.
