import { hashPassword, verifyPassword } from "../lib/password.ts";

async function main() {
  const password = "MyPassword123!";

  const hash = await hashPassword(password);

  console.log("Password hash:", hash);

  const correctPassword = await verifyPassword(hash, password);
  const wrongPassword = await verifyPassword(hash, "WrongPassword");

  console.log("Correct password:", correctPassword);
  console.log("Wrong password:", wrongPassword);
}

main();
