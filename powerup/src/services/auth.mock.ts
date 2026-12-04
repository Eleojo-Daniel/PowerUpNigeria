// MOCK: replace with a real session check once the backend exists.
const KEY = "powerup_mock_session";

export function isLoggedInMock(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false; // storage blocked: treat as logged out
  }
}
