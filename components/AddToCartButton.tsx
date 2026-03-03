"use client";

import { useState, useTransition } from "react";
import { addOrUpdateCartItem } from "@/lib/cart";

type AddToCartButtonProps = {
  productId: number;
};

export default function AddToCartButton({ productId }: AddToCartButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [justAdded, setJustAdded] = useState(false);

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          setJustAdded(false);
          startTransition(async () => {
            try {
              await addOrUpdateCartItem({ productId, quantity: 1 });
              setJustAdded(true);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Failed to add to cart");
            }
          });
        }}
        className="inline-flex items-center justify-center rounded-full bg-brand px-6 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isPending ? "Adding..." : justAdded ? "Added" : "Add to cart"}
      </button>
      {error ? <div className="text-xs text-semantic-danger">{error}</div> : null}
    </div>
  );
}

