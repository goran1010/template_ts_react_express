// better-auth enforces these on sign-up and password reset, and the webapp
// checks them before sending. The minLength messages in the webapp's locale
// files state the minimum, so update them together.
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

export { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH };
