import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  const { pool } = await import("../lib/db.ts");
  const { hashPassword } = await import("../lib/password.ts");

  try  {
    const users = [
      {
        name: "Sara",
        email: "sara@example.com",
        password: "Sara123!",
        role: "student",
      },
      {
        name: "Omar",
        email: "omar@example.com",
        password: "Omar123!",
        role: "student",
      },
      {
        name: "Ms Dar",
        email: "dar@example.com",
        password: "Dar123!",
        role: "instructor",
      },
    ];

    for (const user of users) {
      const passwordHash = await hashPassword(user.password);

      await pool.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name,
             role = EXCLUDED.role`,
        [user.name, user.email, passwordHash, user.role]
      );
    }

    await pool.query(`
      INSERT INTO slots (day, start, "end", room, capacity)
      VALUES
        ('Monday', '10:00 AM', '12:00 PM', 'Room 101', 5),
        ('Wednesday', '02:00 PM', '04:00 PM', 'Room 102', 5),
        ('Friday', '09:00 AM', '11:00 AM', 'Room 103', 5)
      ON CONFLICT (day) DO NOTHING;
    `);

    await pool.query(`
      INSERT INTO bookings (slot_id, user_id)
      SELECT s.id, u.id
      FROM (VALUES
        ('Monday', 'sara@example.com'),
        ('Wednesday', 'omar@example.com'),
        ('Friday', 'dar@example.com')
      ) AS data(day, email)
      JOIN slots s ON s.day = data.day
      JOIN users u ON u.email = data.email
      ON CONFLICT (slot_id, user_id) DO NOTHING;
    `);

    console.log("Lab 11 seed completed successfully.");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
