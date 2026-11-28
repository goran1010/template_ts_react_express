import { z } from "zod";
import {
  apiErrorResponseSchema,
  apiSuccessResponseSchema,
} from "@my-app/shared";

import type { ApiErrorResponse } from "@my-app/shared";

type ApiError = ApiErrorResponse["error"];

const actionSuccessResponseSchema = apiSuccessResponseSchema(z.unknown());

function readApiError(payload: unknown): ApiError | null {
  const result = apiErrorResponseSchema.safeParse(payload);
  return result.success ? result.data.error : null;
}

async function readResponseError(response: Response): Promise<ApiError | null> {
  try {
    return readApiError(await response.json());
  } catch {
    return null;
  }
}

export { actionSuccessResponseSchema, readApiError, readResponseError };
