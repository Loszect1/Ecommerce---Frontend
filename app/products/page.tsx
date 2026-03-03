import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatMoneyFromCents } from "@/lib/format";

type ProductDTO = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  currency_code: string;
  main_image_url?: string | null;
};

export default async function ProductsPage() {
  let products: ProductDTO[] = [];
  let error: string | null = null;
  try {
    products = await apiFetch<ProductDTO[]>("/api/v1/products", {
      // Catalog changes, but not per-second; keep UI snappy with short revalidation.
      next: { revalidate: 30 }
    });
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load products";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">All products</h1>
        <div className="text-xs text-text-muted">Filters and sort coming soon.</div>
      </div>
      {error ? (
        <div className="rounded-xl bg-surface shadow-card p-4 text-sm">
          <div className="font-medium text-semantic-danger">Could not load products</div>
          <div className="text-text-muted mt-1">{error}</div>
        </div>
      ) : null}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.id}`}
            className="group rounded-xl bg-surface shadow-card overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/5] bg-surface-muted group-hover:opacity-90 transition" />
            <div className="p-3 text-xs space-y-1">
              <div className="font-medium truncate">{p.name}</div>
              <div className="text-brand font-semibold">
                {formatMoneyFromCents(p.price_cents, p.currency_code)}
              </div>
              <div className="text-[11px] text-text-muted">Free shipping over $200</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

