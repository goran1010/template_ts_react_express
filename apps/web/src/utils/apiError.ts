import { apiErrorCodeSchema } from "@my-app/shared";

import type { ApiErrorCode } from "@my-app/shared";

// Notification messages for API error codes whose cause and fix are the same
// wherever they occur; other codes fall back to the caller's own message key.
const CODE_MESSAGE_KEYS: Partial<Record<ApiErrorCode, string>> = {
  RATE_LIMITED: "messages.apiError.rateLimited",
  AUTH_REQUIRED: "messages.apiError.authRequired",
  FORBIDDEN: "messages.apiError.forbidden",
};

function notificationMessageKey(
  code: string | undefined,
  fallbackKey: string,
): string {
  const knownCode = apiErrorCodeSchema.safeParse(code);
  if (!knownCode.success) return fallbackKey;
  return CODE_MESSAGE_KEYS[knownCode.data] ?? fallbackKey;
}

export { notificationMessageKey };
