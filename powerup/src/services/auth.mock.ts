// MOCK AUTH SERVICE. Prototype only: it does not check real passwords or store accounts.
// Your backend mentor replaces the bodies of these functions with real API calls.
// Pages only use the functions below, so the pages should not need to change.

export type Role = "customer" | "installer";
export type Session = { fullName: string; email: string; role: Role; phone?: string };

const KEY = "powerup_mock_session";

// Prototype shortcut: signing in with this email previews the installer area.
export const DEMO_INSTALLER_EMAIL = "installer@powerup.test";

export function getSessionMock(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null; // storage blocked or corrupted: treat as logged out
  }
}

export function isLoggedInMock(): boolean {
  return getSessionMock() !== null;
}

function save(session: Session) {
  window.sessionStorage.setItem(KEY, JSON.stringify(session));
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function registerMock(input: {
  fullName: string;
  email: string;
  phone: string; // already normalised to +234...
  password: string;
}): Promise<Session> {
  await wait(600); // simulates a network request
  const session: Session = { fullName: input.fullName.trim(), email: input.email.trim().toLowerCase(), role: "customer", phone: input.phone };
  save(session);
  return session;
}

export async function loginMock(input: { email: string; password: string }): Promise<Session> {
  await wait(600);
  const email = input.email.trim().toLowerCase();
  const role: Role = email === DEMO_INSTALLER_EMAIL ? "installer" : "customer";
  const session: Session = { fullName: role === "installer" ? "Demo Installer" : "Demo Customer", email, role };
  save(session);
  return session;
}

export async function logoutMock(): Promise<void> {
  window.sessionStorage.removeItem(KEY);
}