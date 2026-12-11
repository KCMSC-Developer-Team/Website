export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 100;

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "qwerty",
  "qwerty123",
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "admin",
  "admin123",
  "letmein",
  "welcome",
  "welcome1",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
  "abc123",
  "changeme",
]);

export function validatePassword(password: string, identifier = "") {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must contain at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must contain no more than ${PASSWORD_MAX_LENGTH} characters.`;
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return "Password must contain uppercase and lowercase letters.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one symbol.";
  }

  const normalized = password.toLowerCase();
  if (
    COMMON_PASSWORDS.has(normalized) ||
    normalized.includes("password") ||
    normalized.includes("qwerty") ||
    (identifier && normalized === identifier.trim().toLowerCase())
  ) {
    return "Password is too common. Choose a stronger password.";
  }

  return null;
}
