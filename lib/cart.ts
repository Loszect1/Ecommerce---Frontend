import { apiFetch } from "./api";

export type CartItemDTO = {
  product_id: number;
  quantity: number;
  price_cents_snapshot: number;
};

export type CartDTO = {
  id: number;
  items: CartItemDTO[];
  user_id?: number;
};

const SESSION_KEY = "louis_shop_session_id_v1";
const CART_ID_KEY = "louis_shop_cart_id_v1";

function canUseDOM(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function randomSessionId(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  if (c?.getRandomValues) {
    const bytes = new Uint8Array(16);
    c.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getOrCreateSessionId(): string | null {
  if (!canUseDOM()) return null;
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = randomSessionId();
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return null;
  }
}

export function getCartId(): number | null {
  if (!canUseDOM()) return null;
  try {
    const raw = window.localStorage.getItem(CART_ID_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function setCartId(id: number): void {
  if (!canUseDOM()) return;
  try {
    window.localStorage.setItem(CART_ID_KEY, String(id));
  } catch {
    // ignore storage failures
  }
}

export async function addOrUpdateCartItem(input: {
  productId: number;
  quantity: number;
}): Promise<CartDTO> {
  const sessionId = getOrCreateSessionId();
  const cart = await apiFetch<CartDTO>("/api/v1/cart/items", {
    method: "POST",
    body: {
      session_id: sessionId,
      product_id: input.productId,
      quantity: input.quantity
    }
  });
  setCartId(cart.id);
  return cart;
}

export async function removeCartItem(input: {
  cartId: number;
  productId: number;
}): Promise<CartDTO> {
  return apiFetch<CartDTO>(`/api/v1/cart/${input.cartId}/items/${input.productId}`, {
    method: "DELETE"
  });
}

export async function getCart(input: { cartId: number }): Promise<CartDTO> {
  return apiFetch<CartDTO>(`/api/v1/cart/${input.cartId}`, {
    method: "GET"
  });
}

