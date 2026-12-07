import { Response } from "express";
import { ApiErrorResponse, ApiSuccessResponse } from "../types/api.types.js";

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
) {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
  };

  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: ApiErrorResponse["error"]["code"],
  message: string,
  details?: unknown,
) {
  const payload: ApiErrorResponse = {
    success: false,
    error: details !== undefined ? { code, message, details } : { code, message },
  };

  return res.status(statusCode).json(payload);
}