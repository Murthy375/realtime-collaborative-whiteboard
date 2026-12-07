// express
import type { Request, Response, NextFunction } from "express";

// services
import {
  registerUserService,
  loginUserService,
} from "../services/auth.service.js";

// utils
import { sendSuccess, sendError } from "../utils/apiResponse.js";

export async function registerUserController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const validationResult = req.body;

    const newlyRegisteredUser = await registerUserService(validationResult);
    if (!newlyRegisteredUser) {
      res.status(409).json({ error: "User with this email already exists" });
      return;
    }

    res.status(201).json({ user: newlyRegisteredUser });
  } catch (error) {
    next(error);
  }
}

export async function loginUserController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { email, password } = req.body;

    const result = await loginUserService(email, password);

    if (!result.success) {
      return sendError(res, 401, result.error.code, result.error.message);
    }

    const { accessToken, refreshToken, user } = result.data;

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return sendSuccess(res, 200, "Login successful", user);
  } catch (error) {
    next(error);
  }
}
