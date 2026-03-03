export type TokenPair = {
  access_token: string;
  refresh_token: string;
};

const STORAGE_KEY = "louis_shop_tokens_v1";

let inMemoryTokens: TokenPair | null = null;

function canUseDOM(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function shouldPersistToLocalStorage(): boolean {
  // LocalStorage token storage is acceptable for local dev only.
  return process.env.NODE_ENV !== "production";
}

export function getTokens(): TokenPair | null {
  if (inMemoryTokens) return inMemoryTokens;
  if (!canUseDOM() || !shouldPersistToLocalStorage()) return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TokenPair> | null;
    if (!parsed?.access_token || !parsed?.refresh_token) return null;
    inMemoryTokens = {
      access_token: parsed.access_token,
      refresh_token: parsed.refresh_token
    };
    return inMemoryTokens;
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  return getTokens()?.access_token ?? null;
}

export function setTokens(tokens: TokenPair): void {
  inMemoryTokens = tokens;
  if (!canUseDOM() || !shouldPersistToLocalStorage()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
  } catch {
    // ignore storage failures
  }
}

export function clearTokens(): void {
  inMemoryTokens = null;
  if (!canUseDOM()) return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

