"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";

import { apiFetch } from "@/lib/api";
import {
  addOrUpdateCartItem,
  getCart,
  getCartId,
  removeCartItem,
  type CartDTO
} from "@/lib/cart";
import { formatMoneyFromCents } from "@/lib/format";

type ProductDTO = {
  id: number;
  name: string;
  description: string;
  price_cents: number;
  currency_code: string;
  main_image_url?: string | null;
};

export default function CartPage() {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [productsById, setProductsById] = useState<Record<number, ProductDTO>>({});
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const cartId = getCartId();
    if (!cartId) {
      setCart({ id: 0, items: [] });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const c = await getCart({ cartId });
        if (cancelled) return;
        setCart(c);

        const uniqueProductIds = Array.from(new Set(c.items.map((it) => it.product_id)));
        const products = await Promise.all(
          uniqueProductIds.map((pid) =>
            apiFetch<ProductDTO>(`/api/v1/products/${pid}`, { method: "GET" })
          )
        );
        if (cancelled) return;
        const map: Record<number, ProductDTO> = {};
        for (const p of products) map[p.id] = p;
        setProductsById(map);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load cart");
        setCart({ id: 0, items: [] });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const subtotal = useMemo(() => {
    if (!cart) return 0;
    return cart.items.reduce((sum, it) => sum + it.price_cents_snapshot * it.quantity, 0);
  }, [cart]);

  const currencyCode = useMemo(() => {
    if (!cart) return "USD";
    const first = cart.items[0];
    if (!first) return "USD";
    const p = productsById[first.product_id];
    return p?.currency_code ?? "USD";
  }, [cart, productsById]);

  return (
    <div className="grid gap-8 md:grid-cols-[3fr,2fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
          <Link href="/products" className="text-xs">
            Continue shopping
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl bg-surface shadow-card p-4 text-sm">
            <div className="font-medium text-semantic-danger">Could not load your cart</div>
            <div className="text-text-muted mt-1">{error}</div>
          </div>
        ) : null}

        <div className="rounded-xl bg-surface shadow-card divide-y divide-slate-200">
          {!cart || cart.items.length === 0 ? (
            <div className="p-4 text-sm text-text-muted">Your cart is empty.</div>
          ) : (
            cart.items.map((it) => {
              const p = productsById[it.product_id];
              const lineTotal = it.price_cents_snapshot * it.quantity;
              return (
                <div key={it.product_id} className="p-4 flex items-center gap-4">
                  <div className="h-16 w-16 rounded-lg bg-surface-muted flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {p?.name ?? `Product #${it.product_id}`}
                        </div>
                        <div className="text-xs text-text-muted truncate">
                          {p?.description ?? " "}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-brand">
                        {formatMoneyFromCents(lineTotal, p?.currency_code ?? currencyCode)}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-slate-200 bg-surface px-2 py-1 text-xs">
                        <button
                          type="button"
                          disabled={isPending}
                          className="px-2 py-1 hover:text-brand-dark disabled:opacity-60 disabled:cursor-not-allowed"
                          onClick={() => {
                            if (!cart || cart.id <= 0) return;
                            const nextQty = it.quantity - 1;
                            startTransition(async () => {
                              try {
                                setError(null);
                                if (nextQty <= 0) {
                                  const updated = await removeCartItem({
                                    cartId: cart.id,
                                    productId: it.product_id
                                  });
                                  setCart(updated);
                                  return;
                                }
                                const updated = await addOrUpdateCartItem({
                                  productId: it.product_id,
                                  quantity: nextQty
                                });
                                setCart(updated);
                              } catch (e) {
                                setError(e instanceof Error ? e.message : "Failed to update cart");
                              }
                            });
                          }}
                        >
                          −
                        </button>
                        <span className="px-2 tabular-nums">{it.quantity}</span>
                        <button
                          type="button"
                          disabled={isPending}
                          className="px-2 py-1 hover:text-brand-dark disabled:opacity-60 disabled:cursor-not-allowed"
                          onClick={() => {
                            startTransition(async () => {
                              try {
                                setError(null);
                                const updated = await addOrUpdateCartItem({
                                  productId: it.product_id,
                                  quantity: it.quantity + 1
                                });
                                setCart(updated);
                              } catch (e) {
                                setError(e instanceof Error ? e.message : "Failed to update cart");
                              }
                            });
                          }}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={!cart || cart.id <= 0 || isPending}
                        className="text-xs text-text-muted hover:text-semantic-danger transition disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={() => {
                          if (!cart || cart.id <= 0) return;
                          startTransition(async () => {
                            try {
                              setError(null);
                              const updated = await removeCartItem({
                                cartId: cart.id,
                                productId: it.product_id
                              });
                              setCart(updated);
                            } catch (e) {
                              setError(e instanceof Error ? e.message : "Failed to remove item");
                            }
                          });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <aside className="rounded-xl bg-surface shadow-card p-4 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Subtotal</span>
          <span className="font-semibold">
            {formatMoneyFromCents(subtotal, currencyCode)}
          </span>
        </div>
        <button
          type="button"
          disabled
          className="w-full inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Go to checkout
        </button>
        <div className="text-[11px] text-text-muted">
          Checkout is coming soon. Your cart is already synced with the backend service.
        </div>
      </aside>
    </div>
  );
}
  return (
    <div className="grid gap-8 md:grid-cols-[3fr,2fr]">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
        <div className="rounded-xl bg-surface shadow-card p-4 text-sm text-text-muted">
          Cart items will be loaded from the backend service and kept in sync with your account.
        </div>
      </div>
      <aside className="rounded-xl bg-surface shadow-card p-4 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Subtotal</span>
          <span className="font-semibold">$0.00</span>
        </div>
        <button className="w-full inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition">
          Go to checkout
        </button>
      </aside>
    </div>
  );
}

