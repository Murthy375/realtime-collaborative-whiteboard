import { ServiceErrorCode } from "./common.types.js";

export type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: ServiceErrorCode | "VALIDATION_ERROR" | "INTERNAL_SERVER_ERROR";
    message: string;
    details?: unknown; // Optional field-level validation errors (e.g., from Zod)
  };
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
