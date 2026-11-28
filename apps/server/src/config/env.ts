class Env {
  public NODE_ENV: "development" | "test" | "production";
  public readonly PORT: number;
  public readonly WEBAPP_URL: string;
  public readonly TRUST_PROXY: number | string | false;

  public readonly DATABASE_URL: string;
  public TEST_DATABASE_URL?: string | undefined;

  public readonly SERVER_URL: string;
  public readonly OAUTH_CALLBACK_BASE_URL: string;
  public readonly BETTER_AUTH_SECRET: string;
  public readonly RESEND_API_KEY: string | undefined;
  public readonly RESEND_FROM_EMAIL: string;
  public readonly GITHUB_CLIENT_ID: string;
  public readonly GITHUB_CLIENT_SECRET: string;
  public readonly GOOGLE_CLIENT_ID: string;
  public readonly GOOGLE_CLIENT_SECRET: string;

  public readonly SENTRY_DSN: string | undefined;

  constructor() {
    this.NODE_ENV = Env.#getNodeEnv();
    this.PORT = Env.#getNumberEnv("PORT");
    this.WEBAPP_URL = Env.#getUrlEnv("WEBAPP_URL");
    this.TRUST_PROXY = Env.#getTrustProxy();

    this.DATABASE_URL = Env.#getEnv("DATABASE_URL");
    this.TEST_DATABASE_URL = Env.#getTestEnv("TEST_DATABASE_URL");

    this.SERVER_URL = Env.#getUrlEnv("SERVER_URL");
    // Where the browser reaches the server for OAuth callbacks. When the
    // webapp's host proxies the API (apps/web/netlify.toml), that is the
    // proxy, so the state and session cookies stay on the webapp's domain.
    this.OAUTH_CALLBACK_BASE_URL = (
      Env.#getOptionalEnv("OAUTH_CALLBACK_BASE_URL") ?? this.SERVER_URL
    ).replace(/\/+$/, "");
    this.BETTER_AUTH_SECRET = Env.#getEnv("BETTER_AUTH_SECRET");
    this.RESEND_API_KEY =
      this.NODE_ENV === "production"
        ? Env.#getEnv("RESEND_API_KEY")
        : process.env["RESEND_API_KEY"];
    this.RESEND_FROM_EMAIL =
      Env.#getOptionalEnv("RESEND_FROM_EMAIL") ?? "onboarding@resend.dev";
    this.GITHUB_CLIENT_ID = Env.#getEnv("GITHUB_CLIENT_ID");
    this.GITHUB_CLIENT_SECRET = Env.#getEnv("GITHUB_CLIENT_SECRET");
    this.GOOGLE_CLIENT_ID = Env.#getEnv("GOOGLE_CLIENT_ID");
    this.GOOGLE_CLIENT_SECRET = Env.#getEnv("GOOGLE_CLIENT_SECRET");

    // without it, nothing is sent to Sentry
    this.SENTRY_DSN = Env.#getOptionalEnv("SENTRY_DSN");
  }

  static #getEnv(name: string): string {
    const value = process.env[name];

    if (!value) {
      throw new Error(`Missing environment variable: ${name}`);
    }

    return value;
  }

  // Docker Compose passes "" for a variable that is unset in .env
  static #getOptionalEnv(name: string): string | undefined {
    const value = process.env[name];
    return value === "" ? undefined : value;
  }

  // origins are compared verbatim (verifyOrigin, CORS, trustedOrigins), and
  // a trailing slash never appears in a browser Origin header
  static #getUrlEnv(name: string): string {
    return Env.#getEnv(name).replace(/\/+$/, "");
  }

  // Express's "trust proxy": how many proxies in front of the server append
  // to X-Forwarded-For, or a comma-separated list of the addresses to trust.
  // Unset trusts none, so req.ip is the connecting peer. There is no "true":
  // it would take the client's own claim as its address.
  static #getTrustProxy(): number | string | false {
    const value = Env.#getOptionalEnv("TRUST_PROXY");
    if (value === undefined) return false;
    return /^\d+$/.test(value) ? Number(value) : value;
  }

  static #getTestEnv(name: string): string | undefined {
    if (process.env["NODE_ENV"] === "test") {
      if (!process.env[name]) {
        throw new Error(
          `Missing environment variable for test environment: ${name}`,
        );
      }
    }
    return process.env[name];
  }

  static #getNumberEnv(name: string): number {
    const value = Env.#getEnv(name);
    const numberValue = Number(value);

    if (Number.isNaN(numberValue)) {
      throw new Error(`Environment variable ${name} must be a number`);
    }

    return numberValue;
  }

  static #getNodeEnv(): "development" | "test" | "production" {
    const value = process.env["NODE_ENV"] ?? "development";

    if (value !== "development" && value !== "test" && value !== "production") {
      throw new Error("NODE_ENV must be one of: development, test, production");
    }

    return value;
  }
}

const env = new Env();

export { env };
