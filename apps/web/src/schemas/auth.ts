import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@my-app/shared";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const signupPasswordMinLengthSchema = z.string().min(PASSWORD_MIN_LENGTH);

const signupPasswordRequiresNumberSchema = z.string().regex(/\d/);

const loginPasswordSchema = z.string().trim().min(1);

function getSignupPasswordValidationKey(password: string) {
  if (!signupPasswordMinLengthSchema.safeParse(password).success) {
    return "validation.password.minLength";
  }

  if (!signupPasswordRequiresNumberSchema.safeParse(password).success) {
    return "validation.password.requiresNumber";
  }

  return null;
}

export { emailSchema, loginPasswordSchema, getSignupPasswordValidationKey };
