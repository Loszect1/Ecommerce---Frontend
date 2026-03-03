import Link from "next/link";

const mockProducts = [
  {
    id: 1,
    name: "Minimalist Chair",
    price: "$120.00",
    image:
      "https://images.pexels.com/photos/6964079/pexels-photo-6964079.jpeg?auto=compress&cs=tinysrgb&w=800"
  },
  {
    id: 2,
    name: "Soft Cotton Hoodie",
    price: "$89.00",
    image:
      "https://images.pexels.com/photos/7671166/pexels-photo-7671166.jpeg?auto=compress&cs=tinysrgb&w=800"
  },
  {
    id: 3,
    name: "Noise-cancelling Headphones",
    price: "$199.00",
    image:
      "https://images.pexels.com/photos/3394664/pexels-photo-3394664.jpeg?auto=compress&cs=tinysrgb&w=800"
  }
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="grid gap-8 md:grid-cols-[3fr,2fr] items-center">
        <div className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            A calm, modern store designed for long browsing.
          </h1>
          <p className="text-text-muted text-sm md:text-base max-w-xl">
            Discover carefully curated products with a clean interface and comfortable contrast.
            Optimized for long sessions without eye strain.
          </p>
          <div className="flex gap-3">
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-full bg-brand px-6 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition"
            >
              Shop products
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-2 text-sm font-medium text-text-primary hover:border-brand hover:text-brand-dark transition"
            >
              Sign in
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {mockProducts.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-xl bg-surface shadow-card flex flex-col"
            >
              <div className="aspect-[4/5] bg-surface-muted" />
              <div className="p-3 text-xs space-y-1">
                <div className="font-medium truncate">{p.name}</div>
                <div className="text-brand font-semibold">{p.price}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

