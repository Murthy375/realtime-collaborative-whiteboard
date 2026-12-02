// bcryptjs
import bcrypt from "bcryptjs";

// jose
import { SignJWT } from "jose";

export function hashPassword(password: string): string {
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  return hashedPassword;
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

type Payload = Record<string, unknown>;

export async function generateToken(
  secret: string,
  payload: Payload,
  expiresIn: number,
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${expiresIn}s`)
    .sign(secretKey);
}
