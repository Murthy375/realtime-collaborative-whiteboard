// db
import { db } from "../db/postgres-connection.js";
import { userTable } from "../db/schema.js";
import { eq } from "drizzle-orm";

// validation
import { registerUserValidationSchema } from "../validations/auth.schema.js";

// utils
import { hashPassword } from "../utils/auth.utils.js";

// zod
import type { z } from "zod";
type RegisterUserInput = z.infer<typeof registerUserValidationSchema>;

export async function getUserByEmail(email: string) {
  const [user] = await db
    .select({
      id: userTable.id,
      email: userTable.email,
    })
    .from(userTable)
    .where(eq(userTable.email, email))
    .limit(1);

  return user;
}

export async function registerUserService(input: RegisterUserInput) {
  const existingUser = await getUserByEmail(input.email);

  if (existingUser) {
    return null;
  }

  const [user] = await db
    .insert(userTable)
    .values({
      ...input,
      password: hashPassword(input.password),
    })
    .returning({
      id: userTable.id,
      name: userTable.name,
      fname: userTable.fname,
      lname: userTable.lname,
      email: userTable.email,
      createdAt: userTable.createdAt,
      updatedAt: userTable.updatedAt,
    });

  return user;
}
