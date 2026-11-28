import type { Response } from "express";
import type { ApiErrorCode, ApiValidationIssue } from "@my-app/shared";

interface ErrorOptions {
  status?: number;
  message?: string;
  code: ApiErrorCode;
  issues?: ApiValidationIssue[];
}

interface SuccessOptions {
  status?: number;
  data?: unknown;
  message?: string | null;
}

function sendSuccess(
  res: Response,
  { status = 200, data = null, message = null }: SuccessOptions = {},
) {
  res.status(status).json({ data, message });
}

function sendError(
  res: Response,
  { status = 500, message = "Request failed.", code, issues }: ErrorOptions,
) {
  return res.status(status).json({
    error: {
      code,
      message,
      ...(issues !== undefined && { issues }),
    },
  });
}

export { sendSuccess, sendError };
