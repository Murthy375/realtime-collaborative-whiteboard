// express
import type { Request, Response, NextFunction } from "express";

// schema
import { registerUserValidationSchema } from "../validations/auth.schema.js";

export function validateRegisterRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const validationResult = registerUserValidationSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({ error: validationResult.error.format() });
  }

  req.body = validationResult.data;
  next();
}
