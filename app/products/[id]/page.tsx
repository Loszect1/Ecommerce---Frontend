import AddToCartButton from "@/components/AddToCartButton";
import { apiFetch } from "@/lib/api";
import { formatMoneyFromCents } from "@/lib/format";

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

type ProductDTO = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  currency_code: string;
  main_image_url?: string | null;
};

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const id = Number(params.id);
  let product: ProductDTO | null = null;
  let error: string | null = null;

  if (!Number.isFinite(id) || id <= 0) {
    error = "Invalid product id";
  } else {
    try {
      product = await apiFetch<ProductDTO>(`/api/v1/products/${id}`, {
        next: { revalidate: 30 }
      });
    } catch (e) {
      error = e instanceof Error ? e.message : "Failed to load product";
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-[3fr,2fr]">
      <div className="rounded-xl bg-surface shadow-card aspect-[4/5]" />
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {product?.name ?? "Product"}
          </h1>
          <p className="text-sm text-text-muted mt-1">
            {product?.description ?? " "}
          </p>
          {error ? <div className="text-xs text-semantic-danger mt-2">{error}</div> : null}
        </div>
        <div className="space-y-2">
          <div className="text-xl font-semibold text-brand">
            {product
              ? formatMoneyFromCents(product.price_cents, product.currency_code)
              : "--"}
          </div>
          <div className="text-xs text-text-muted">In stock · Ships in 2–4 days</div>
        </div>
        {product ? <AddToCartButton productId={product.id} /> : null}
      </div>
    </div>
  );
}

