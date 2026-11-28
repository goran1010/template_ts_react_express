import { z } from "zod";

const apiErrorCodeSchema = z.enum([
  "VALIDATION_ERROR",
  "AUTH_REQUIRED",
  "FORBIDDEN",
  "NOT_FOUND",
  "RATE_LIMITED",
  "REQUEST_FAILED",
  "UNAVAILABLE",
  "INTERNAL_SERVER_ERROR",
]);

const apiValidationIssueSchema = z.object({
  path: z.string(),
  code: z.string(),
  message: z.string(),
});

// The webapp and the server deploy separately, so a client may meet a code
// added after it was built: the code is read as any string, and only the
// server is held to the known list through ApiErrorCode.
const apiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    issues: z.array(apiValidationIssueSchema).optional(),
  }),
});

function apiSuccessResponseSchema<Data extends z.ZodType>(data: Data) {
  return z.object({
    data,
    message: z.string().nullable(),
  });
}

type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;
type ApiValidationIssue = z.infer<typeof apiValidationIssueSchema>;
type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;

export {
  apiErrorCodeSchema,
  apiValidationIssueSchema,
  apiErrorResponseSchema,
  apiSuccessResponseSchema,
};
export type { ApiErrorCode, ApiValidationIssue, ApiErrorResponse };
