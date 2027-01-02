import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from "./auth.constants";

export const VALIDATION_MESSAGES = {
  emailRequired: "Enter your email address.",
  emailInvalid: "Enter a valid email address.",
  passwordRequired: "Enter your password.",
  passwordTooShort: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  passwordMismatch: "The passwords don’t match.",
  fullNameRequired: "Enter your full name.",
  fullNameTooLong: `Use at most ${MAX_NAME_LENGTH} characters.`,
} as const;

export const AUTH_ERROR_MESSAGES = {
  invalidCredentials: "The email or password is incorrect.",
  emailNotConfirmed: "Confirm your email before logging in.",
  accountExists: "An account with this email already exists. Try logging in.",
  weakPassword: "Choose a stronger password that meets the password requirements.",
  samePassword: "Choose a password that’s different from your current one.",
  network: "Couldn’t connect. Check your connection and try again.",
  rateLimited: "Too many attempts. Wait a little and try again.",
  invalidLink: "This link is invalid or expired. Request a new one.",
  signUpDisabled: "New sign-ups are currently turned off.",
} as const;

export const AUTH_FALLBACK_MESSAGES = {
  signUp: "Couldn’t create your account. Try again.",
  signIn: "Couldn’t log you in. Try again.",
  signOut: "Couldn’t log you out. Try again.",
  passwordRecovery: "Couldn’t send the recovery email. Try again.",
  updatePassword: "Couldn’t update your password. Try again.",
  updateName: "Couldn’t change your name. Try again.",
  authLink: AUTH_ERROR_MESSAGES.invalidLink,
} as const;

export const INTRO_MESSAGES = {
  appName: "card wallet",
  taglineFirst: "every card you own.",
  taglineSecond: "locked, organised, never late.",
  getStarted: "Get started",
  soundOn: "Turn sound on",
  soundOff: "Turn sound off",
  securityNote: "AES-256 encrypted · only you hold the key",
} as const;

export const ACCESS_PAUSED_MESSAGES = {
  title: "Access paused",
  body: "You can’t use Card Wallet right now. Your cards and statements are still saved. Tap the email icon to ask for help.",
  noEmailApp: (address: string) => `This phone has no email app. Write to ${address} for help.`,
  askForHelp: "Email for help",
  emailSubject: "Card Wallet: my access is paused",
  emailBody: (account: string) =>
    `Hi,\r\n\r\nMy Card Wallet access is paused. Can you help me?\r\n\r\nMy account: ${account}`,
  logOut: "Log out",
} as const;

export const APP_PAUSED_MESSAGES = {
  title: "Back soon",
  body: "We’re fixing something. Your cards and statements are safe.",
} as const;
