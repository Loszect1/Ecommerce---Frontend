export default function AdminProductsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Admin · Products</h1>
      <div className="rounded-xl bg-surface shadow-card p-4 text-sm text-text-muted">
        Admin CRUD for products will be connected to the secured backend endpoints. This view will
        list products with quick actions to edit, publish/unpublish, and adjust stock.
      </div>
    </div>
  );
}

