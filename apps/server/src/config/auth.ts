import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@my-app/shared";

import { prisma } from "../db/prisma.js";
import { env } from "./env.js";
import { sendConfirmationEmail } from "../email/confirmationEmail.js";
import { sendResetPasswordEmail } from "../email/resetPasswordEmail.js";
import { CLIENT_IP_HEADER } from "../auth/forwardClientIp.js";
import { logger } from "../utils/logger.js";

const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  baseURL: env.SERVER_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.WEBAPP_URL],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail(user.email, url);
    },
    // a reset is often a response to a leaked password, so it also signs
    // out every other session
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    // a blocked unverified sign-in re-sends the link, otherwise the user
    // has no way to request a new one
    sendOnSignIn: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendConfirmationEmail(user.email, url);
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["github", "google"],
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["ADMIN", "USER"],
        defaultValue: "USER",
        input: false,
      },
    },
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      redirectURI: `${env.OAUTH_CALLBACK_BASE_URL}/api/auth/callback/github`,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      redirectURI: `${env.OAUTH_CALLBACK_BASE_URL}/api/auth/callback/google`,
    },
  },
  advanced: {
    ipAddress: {
      // set by forwardClientIp from req.ip, which follows TRUST_PROXY
      ipAddressHeaders: [CLIENT_IP_HEADER],
    },
  },
  // better-auth's own warnings and errors, as pino JSON like the rest of the
  // server's logs; pino only expands an Error when it sits under err. The
  // source lets src/sentry.ts tell these lines apart.
  logger: {
    log: (level, message, ...args: unknown[]) => {
      const err = args.find((arg) => arg instanceof Error);
      const details = args.filter((arg) => arg !== err);
      logger[level](
        {
          source: "better-auth",
          err,
          details: details.length > 0 ? details : undefined,
        },
        message,
      );
    },
  },
});

export { auth };
