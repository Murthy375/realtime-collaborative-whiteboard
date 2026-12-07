// express
import type { Request, Response, NextFunction } from "express";

// schema
import {
  registerUserValidationSchema,
  loginUserValidationSchema,
} from "../validations/auth.schema.js";

// utils
import { sendError } from "../utils/apiResponse.js";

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

export function validateLoginRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const validationResult = loginUserValidationSchema.safeParse(req.body);

  if (!validationResult.success) {
    const details = validationResult.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "Invalid request data",
      details,
    );
  }

  req.body = validationResult.data;
  next();
}
