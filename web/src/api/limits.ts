// Limits of RegisterRequest in src/server/api/openapi.yaml.
// The server enforces them; the client checks them first to give a translated message.
// Update both together.
export const EMAIL_MAX_LENGTH = 254
export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128

// Deliberately loose: the server has the final word on the email format.
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
