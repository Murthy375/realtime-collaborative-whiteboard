// db
import { db } from "../db/postgres-connection.js";
import { userTable } from "../db/schema.js";
import { eq } from "drizzle-orm";

// env
import "dotenv/config";

// validation
import { registerUserValidationSchema } from "../validations/auth.schema.js";

// types
import type { ServiceResult } from "../types/common.types.js";

// utils
import {
  generateToken,
  hashPassword,
  verifyPassword,
} from "../utils/auth.utils.js";

// zod
import type { z } from "zod";
type RegisterUserInput = z.infer<typeof registerUserValidationSchema>;

export async function getUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(userTable)
    .where(eq(userTable.email, email))
    .limit(1);

  return user;
}

type LoginUserInfo = Pick<
  NonNullable<Awaited<ReturnType<typeof getUserByEmail>>>,
  "id" | "name" | "fname" | "lname" | "email" | "createdAt" | "updatedAt"
>;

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

export async function loginUserService(
  email: string,
  password: string,
): Promise<
  ServiceResult<{
    accessToken: string;
    refreshToken: string;
    user: LoginUserInfo;
  }>
> {
  const user = await getUserByEmail(email);

  if (!user || !verifyPassword(password, user.password)) {
    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    };
  }

  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!accessSecret || !refreshSecret) {
    throw new Error("JWT secrets are not configured in environment variables");
  }

  const tokenPayload = { id: user.id, email: user.email };

  const accessToken = await generateToken(accessSecret, tokenPayload, 900);
  const refreshToken = await generateToken(refreshSecret, tokenPayload, 604800);

  return {
    success: true,
    data: {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        fname: user.fname,
        lname: user.lname,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  };
}
