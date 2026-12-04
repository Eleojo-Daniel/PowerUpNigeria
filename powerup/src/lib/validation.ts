// Form validation helpers shared by the register and login pages.

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email address, like name@example.com.";
  return null;
}

/**
 * Accepts 0803 123 4567, 08031234567, 2348031234567 or +234 803 123 4567.
 * Returns the number as +2348031234567, or null if it is not a valid Nigerian mobile number.
 */
export function normaliseNigerianPhone(value: string): string | null {
  const digits = value.replace(/[\s\-().]/g, "");
  let national: string;
  if (/^\+234\d{10}$/.test(digits)) national = digits.slice(4);
  else if (/^234\d{10}$/.test(digits)) national = digits.slice(3);
  else if (/^0\d{10}$/.test(digits)) national = digits.slice(1);
  else return null;
  return /^[789]\d{9}$/.test(national) ? `+234${national}` : null;
}

export function validatePhone(value: string): string | null {
  if (!value.trim()) return "Enter your phone number.";
  if (!normaliseNigerianPhone(value)) return "Enter a valid Nigerian number, like 0803 123 4567.";
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return "Enter a password.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return "Include at least one letter and one number.";
  return null;
}

/** Only allow redirects to pages inside this app, never to another website. */
export function safeRedirectPath(next: string | null, fallback: string): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return fallback;
}
