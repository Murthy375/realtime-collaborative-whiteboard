export type ServiceErrorCode = "INVALID_CREDENTIALS" | "EMAIL_ALREADY_EXISTS";

export type ServiceError = {
  code: ServiceErrorCode;
  message: string;
};

export type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: ServiceError };
