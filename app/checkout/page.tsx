export default function CheckoutPage() {
  return (
    <div className="grid gap-8 md:grid-cols-[3fr,2fr]">
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <div className="rounded-xl bg-surface shadow-card p-4 space-y-4 text-sm">
          <div className="space-y-2">
            <h2 className="font-medium">Shipping details</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Full name"
                className="rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                placeholder="Phone"
                className="rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                placeholder="Address line 1"
                className="col-span-2 rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                placeholder="City"
                className="rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                placeholder="Postal code"
                className="rounded-lg border border-slate-200 bg-surface px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
          </div>
        </div>
      </section>
      <aside className="rounded-xl bg-surface shadow-card p-4 space-y-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-text-muted">Order total</span>
          <span className="text-lg font-semibold text-brand">$0.00</span>
        </div>
        <button className="w-full inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition">
          Place order
        </button>
        <p className="text-[11px] text-text-muted">
          Payments will be processed securely via Stripe. You will be redirected to a confirmation
          page after successful payment.
        </p>
      </aside>
    </div>
  );
}

