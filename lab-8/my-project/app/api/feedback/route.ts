
import { getFeedback, addFeedback, type Feedback } from "@/lib/feedback";

// Process-local idempotency store
type IdempotencyRecord = {
  name: string;
  message: string;
  item: Feedback;
};

const idempotencyStore = new Map<string, IdempotencyRecord>();

// Common error response
function errorResponse(
  code: string,
  message: string,
  status: number
) {
  return Response.json(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  );
}

// GET: Retrieve feedback with offset pagination
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const limitParam = searchParams.get("limit");
  const offsetParam = searchParams.get("offset");

  const limit = limitParam === null ? 10 : Number(limitParam);
  const offset = offsetParam === null ? 0 : Number(offsetParam);

  // Validate non-negative whole numbers
  const isValidInteger = (value: string | null): boolean => {
    if (value === null) return true;

    return (
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value))
    );
  };

  if (
    !isValidInteger(limitParam) ||
    !isValidInteger(offsetParam) ||
    limit > 50
  ) {
    return errorResponse(
      "INVALID_QUERY",
      "Limit and offset must be non-negative whole numbers. Limit cannot exceed 50.",
      400
    );
  }

  const feedback = await getFeedback();

  // Newest records first
  const newestFirst = [...feedback].sort(
    (a, b) => b.id - a.id
  );

  // Select requested records
  const data = newestFirst.slice(
    offset,
    offset + limit
  );

  const hasMore = offset + data.length < newestFirst.length;

  return Response.json({
    data,
    page: {
      limit,
      offset,
      hasMore,
    },
  });
}

// POST: Create feedback with validation and idempotency
export async function POST(request: Request) {
  // 1. Read Idempotency-Key header
  const key = request.headers.get("Idempotency-Key");

  // Visible ASCII characters: ! through ~
  if (
    key === null ||
    !/^[\x21-\x7E]{1,100}$/.test(key)
  ) {
    return errorResponse(
      "INVALID_IDEMPOTENCY_KEY",
      "Idempotency-Key must contain 1 to 100 visible ASCII characters.",
      400
    );
  }

  // 2. Parse JSON safely
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "INVALID_JSON",
      "Request body must contain valid JSON.",
      400
    );
  }

  // 3. Check that body is a JSON object
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Request body must be a JSON object.",
      422
    );
  }

  const data = body as Record<string, unknown>;

  // 4. Validate name
  if (
    typeof data.name !== "string" ||
    !data.name.trim() ||
    data.name.trim().length > 80
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Name is required and must not exceed 80 characters.",
      422
    );
  }

  // 5. Validate message
  if (
    typeof data.message !== "string" ||
    !data.message.trim() ||
    data.message.trim().length > 1000
  ) {
    return errorResponse(
      "VALIDATION_ERROR",
      "Message is required and must not exceed 1000 characters.",
      422
    );
  }

  // 6. Normalize input by trimming whitespace
  const name = data.name.trim();
  const message = data.message.trim();

  // 7. Check whether this key was used before
  const previous = idempotencyStore.get(key);

  if (previous) {
    // Same key, different normalized input
    if (
      previous.name !== name ||
      previous.message !== message
    ) {
      return errorResponse(
        "IDEMPOTENCY_CONFLICT",
        "This Idempotency-Key was already used with different input.",
        409
      );
    }

    // Same key, same input: return original item
    return Response.json(previous.item, {
      status: 201,
      headers: {
        "Idempotency-Replayed": "true",
      },
    });
  }

  // 8. Create a new feedback item using existing storage
  let item: Feedback;

  try {
    item = await addFeedback(name, message);
  } catch {
    return errorResponse(
      "SERVER_ERROR",
      "Unable to save feedback.",
      500
    );
  }

  // 9. Save key, normalized input, and created result
  idempotencyStore.set(key, {
    name,
    message,
    item,
  });

  // 10. Return created item
  return Response.json(item, {
    status: 201,
  });
}

