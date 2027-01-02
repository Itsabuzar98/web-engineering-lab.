# Lab 10 — Authentication

## Task 1: Database Schema

Created two PostgreSQL tables:

- users: Stores user account information and password hashes.
- sessions: Stores login sessions connected to users.

Added a foreign key from sessions.user_id to users.id.
Added an index on sessions.user_id.
Configured lab_app permissions.

## Task 2: Password Hashing

Installed the argon2 package.

Created lib/password.ts with two functions:

- hashPassword(): Hashes passwords using Argon2id.
- verifyPassword(): Verifies a password against its hash.

Configuration:
- Algorithm: Argon2id
- Memory: 64 MiB
- Iterations: 3
- Parallelism: 1

Testing:
- Correct password returned true.
- Incorrect password returned false.

Result: Password hashing and verification work successfully.
## Task 2: User Registration

Created lib/register.ts.

Implemented registerUser():

1. Receives name, email and password.
2. Hashes the password using Argon2id.
3. Converts email to lowercase and removes surrounding spaces.
4. Inserts the user using parameterized SQL.
5. Returns the new user's public information.

Testing results:

- New user registration: Successful.
- Duplicate email: Rejected (PostgreSQL error 23505).
- Password stored as Argon2id hash: Confirmed.
- Temporary test account: Deleted after testing.
