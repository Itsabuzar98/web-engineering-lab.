# Feedback Collection API Notes

## 1. Existing Application Flow

The current feedback form submits data to the `submitFeedback` Server Action in `app/feedback/actions.ts`.

The flow is:

1. The user enters their name and feedback message.
2. The form submits the data to `submitFeedback`.
3. The Server Action retrieves the values using `formData.get()`.
4. The input fields are validated.
5. The `addFeedback()` function in `lib/feedback.ts` creates a new feedback object.
6. The feedback object is saved in `feedback.json`.
7. `revalidatePath("/feedback")` refreshes the feedback page.

The `getFeedback()` function reads the saved records from the JSON file and returns them to the page.

## 2. Collection Resource

The feedback collection endpoint is:

`/api/feedback`

One feedback item has the following JSON representation:

```json
{
  "id": 123,
  "name": "Ava",
  "message": "Helpful session"
}
```

### Item fields

| Field | Description |
|---|---|
| id | Unique identifier of the feedback item |
| name | Name of the person submitting feedback |
| message | Feedback message |

The API must not expose filesystem paths or internal idempotency data.

## 3. GET Request

GET is used to retrieve feedback records from the collection.

The collection supports two pagination approaches.

### Offset pagination

Example:

`GET /api/feedback?limit=2&offset=0`

- `limit` specifies the maximum number of items to return.
- `offset` specifies how many items to skip.
- Returns the requested window of feedback records.
- Items are returned newest first.
- Successful response status: **200 OK**.

### Cursor pagination

Example:

`GET /api/feedback?limit=2&after=123`

- `limit` specifies the maximum number of items to return.
- `after` specifies the cursor ID.
- Returns items whose IDs come after the supplied cursor.
- Successful response status: **200 OK**.

The exact pagination envelope fields must follow the API implementation's defined response structure.

## 4. POST Request

POST is used to create a new feedback item in the collection.

Endpoint:

`POST /api/feedback`

Example JSON request:

```json
{
  "name": "Ava",
  "message": "Helpful session"
}
```

The request must include an `Idempotency-Key` header.

Example:

`Idempotency-Key: feedback-request-001`

On successful creation:

- A new feedback item is created.
- The server generates its ID.
- The response contains the created item.
- The response status is **201 Created**.

### Why POST is used

POST is appropriate because the client is asking the server to create a new member of the feedback collection.

The server controls the creation of the new resource and its identifier.

### Idempotency behavior

Idempotency protects against duplicate creation when a client retries a request.

- Repeating the same key with the same normalized request returns the original created item.
- A duplicate item must not be created.
- Reusing the same key with a different normalized request returns **409 Conflict**.

## 5. Error Response Format

Errors must use a consistent JSON structure.

Example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Name is required."
  }
}
```

The server must not expose stack traces.

### HTTP Status Codes

| Status | Meaning | When it is used |
|---|---|---|
| 200 OK | Successful request | GET retrieves feedback |
| 201 Created | Resource created | POST successfully creates feedback |
| 400 Bad Request | Invalid request | Malformed JSON, invalid query syntax, or missing/invalid Idempotency-Key |
| 409 Conflict | Request conflict | Same idempotency key reused with a different normalized request |
| 422 Unprocessable Content | Validation failure | Well-formed JSON body fails field validation |

## 6. Why GET Must Not Change Data

GET is an HTTP method intended to retrieve information.

A GET request must not create, update, or delete feedback records.

For example:

`GET /api/feedback`

should only return existing feedback records.

If GET changed data, simply refreshing a page or a browser retrying a request could accidentally modify the collection.

POST is used for creating feedback, while GET is used for reading it.

## 7. Offset Pagination vs Cursor Pagination

### Offset pagination

Example:

`GET /api/feedback?limit=2&offset=0`

Offset pagination selects records based on their position in the collection.

Advantages:
- Easy to understand and implement.
- Allows users to request a particular page by calculating the offset.

Disadvantages:
- New records can shift the positions of existing records.
- This can cause duplicate or skipped records between page requests.

### Cursor pagination

Example:

`GET /api/feedback?limit=2&after=123`

Cursor pagination uses an identifier as a reference point instead of relying on the record's position.

Advantages:
- More stable when new records

## Offset Pagination Testing

### Default request
GET /api/feedback

Uses limit=10 and offset=0.

### Limited request
GET /api/feedback?limit=1&offset=0

Returns one feedback record.

### Invalid request
GET /api/feedback?limit=abc&offset=0

Returns 400 Bad Request because the limit is invalid.

### Response structure

The response contains:
- data: array of feedback records
- page.limit: requested limit
- page.offset: requested offset
- page.hasMore: indicates whether more records exist



## POST Validation and Idempotency

The POST endpoint is `/api/feedback`.

It accepts a JSON object containing:
- name: required non-empty string, maximum 80 characters.
- message: required non-empty string, maximum 1000 characters.

Both fields are trimmed before saving.

The request requires an `Idempotency-Key` header containing 1–100 visible ASCII characters.

### Idempotency behavior

The application uses a process-local JavaScript Map as its idempotency store.

Each entry stores:
- The idempotency key.
- The normalized name and message.
- The original created feedback item.

Behavior:
- New key: creates an item and returns 201 Created.
- Same key and same normalized input: returns the original item with `Idempotency-Replayed: true`.
- Same key and different normalized input: returns 409 Conflict.

### Storage choice

The API reuses the existing `feedback.json` file through the `addFeedback()` server-side helper. Existing Lab 7 feedback records remain readable. No separate API feedback data file is used.

### Idempotency limitations

The Map is process-local and stored in memory. It can be lost when the server restarts, and separate server instances do not share it. Concurrent requests can also race and create duplicates because the Map check and file write are not atomic.

A production implementation should use persistent database storage with a unique constraint on the idempotency key and transactional writes.

### POST status codes

| Status | Meaning |
|---|---|
| 201 | Feedback created, or original item replayed |
| 400 | Malformed JSON or invalid/missing Idempotency-Key |
| 409 | Same key reused with different normalized input |
| 422 | Invalid name or message |
| 500 | Unexpected storage failure |

