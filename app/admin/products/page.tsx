"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatMoneyFromCents } from "@/lib/format";
import { getAccessToken } from "@/lib/auth";

type AdminProduct = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  currency_code: string;
  main_image_url?: string | null;
  is_active: boolean;
};

type CreateProductPayload = {
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  currency_code: string;
  main_image_url?: string | null;
  is_active?: boolean;
  initial_stock?: number;
};

type UpdateProductPayload = Omit<CreateProductPayload, "initial_stock">;

function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPriceDollars, setFormPriceDollars] = useState("");
  const [formCurrency, setFormCurrency] = useState("USD");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  const [formInitialStock, setFormInitialStock] = useState("0");

  const token = getAccessToken();

  const loadProducts = useCallback(async () => {
    if (!token) {
      setError("Please log in to access admin.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await apiFetch<AdminProduct[]>("/api/v1/admin/products", {
        method: "GET",
        token
      });
      setProducts(list ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
      if (msg.includes("401") || msg === "unauthorized") {
        router.push("/login");
        return;
      }
    } finally {
      setLoading(false);
    }
  }, [token, router]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormName("");
    setFormSlug("");
    setFormDescription("");
    setFormPriceDollars("");
    setFormCurrency("USD");
    setFormImageUrl("");
    setFormIsActive(true);
    setFormInitialStock("0");
    setFormError(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormSlug(p.slug);
    setFormDescription(p.description ?? "");
    setFormPriceDollars((p.price_cents / 100).toFixed(2));
    setFormCurrency(p.currency_code || "USD");
    setFormImageUrl(p.main_image_url ?? "");
    setFormIsActive(p.is_active);
    setFormInitialStock("0");
    setFormError(null);
    setShowForm(true);
  };

  const handleNameChange = (name: string) => {
    setFormName(name);
    if (!editingId) setFormSlug(slugFromName(name));
  };

  const submitForm = async () => {
    const slug = formSlug.trim();
    const name = formName.trim();
    if (!slug || !name) {
      setFormError("Name and slug are required.");
      return;
    }
    const priceCents = Math.round(parseFloat(formPriceDollars || "0") * 100);
    if (priceCents < 0) {
      setFormError("Price must be >= 0.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editingId) {
        const payload: UpdateProductPayload = {
          slug,
          name,
          description: formDescription.trim(),
          price_cents: priceCents,
          currency_code: formCurrency,
          is_active: formIsActive
        };
        if (formImageUrl.trim()) payload.main_image_url = formImageUrl.trim() || undefined;
        await apiFetch<AdminProduct>(`/api/v1/admin/products/${editingId}`, {
          method: "PUT",
          body: payload,
          token: token ?? undefined
        });
      } else {
        const payload: CreateProductPayload = {
          slug,
          name,
          description: formDescription.trim(),
          price_cents: priceCents,
          currency_code: formCurrency,
          is_active: formIsActive,
          initial_stock: parseInt(formInitialStock, 10) || 0
        };
        if (formImageUrl.trim()) payload.main_image_url = formImageUrl.trim() || undefined;
        await apiFetch<AdminProduct>("/api/v1/admin/products", {
          method: "POST",
          body: payload,
          token: token ?? undefined
        });
      }
      resetForm();
      await loadProducts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete product "${name}"? This will deactivate it.`)) return;
    if (!token) return;
    try {
      await apiFetch(`/api/v1/admin/products/${id}`, {
        method: "DELETE",
        token
      });
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl bg-surface shadow-card p-8 text-center text-text-muted">
        Loading products...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Admin · Products</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/products"
            className="rounded-full border border-slate-200 bg-surface px-4 py-2 text-sm hover:bg-surface-muted"
          >
            View store
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Add product
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl bg-surface shadow-card p-4 text-sm">
          <div className="font-medium text-semantic-danger">{error}</div>
          {error.includes("403") || error.toLowerCase().includes("forbidden") ? (
            <p className="mt-1 text-text-muted">Your account does not have admin access.</p>
          ) : null}
        </div>
      ) : null}

      {showForm ? (
        <div className="rounded-xl bg-surface shadow-card p-6 space-y-4">
          <h2 className="text-lg font-medium">
            {editingId ? "Edit product" : "New product"}
          </h2>
          {formError ? (
            <div className="text-sm text-semantic-danger">{formError}</div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-sm text-text-muted">Name</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                placeholder="Product name"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm text-text-muted">Slug</label>
              <input
                type="text"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                placeholder="url-slug"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-sm text-text-muted">Description</label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="Optional description"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-sm text-text-muted">Price (e.g. 29.99)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formPriceDollars}
                onChange={(e) => setFormPriceDollars(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm text-text-muted">Currency</label>
              <select
                value={formCurrency}
                onChange={(e) => setFormCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <option value="USD">USD</option>
                <option value="VND">VND</option>
              </select>
            </div>
            {!editingId ? (
              <div className="space-y-1">
                <label className="block text-sm text-text-muted">Initial stock</label>
                <input
                  type="number"
                  min="0"
                  value={formInitialStock}
                  onChange={(e) => setFormInitialStock(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
            ) : null}
          </div>
          <div className="space-y-1">
            <label className="block text-sm text-text-muted">Image URL (optional)</label>
            <input
              type="url"
              value={formImageUrl}
              onChange={(e) => setFormImageUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="https://..."
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="formIsActive"
              checked={formIsActive}
              onChange={(e) => setFormIsActive(e.target.checked)}
              className="rounded border-slate-300"
            />
            <label htmlFor="formIsActive" className="text-sm">
              Active (visible on store)
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={submitForm}
              disabled={saving}
              className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm hover:bg-surface-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-xl bg-surface shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-surface-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-center font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                    No products yet. Click &quot;Add product&quot; to create one.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-text-muted">{p.slug}</td>
                    <td className="px-4 py-3 text-right">
                      {formatMoneyFromCents(p.price_cents, p.currency_code)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={
                          p.is_active
                            ? "text-green-600"
                            : "text-text-muted"
                        }
                      >
                        {p.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="text-brand hover:underline mr-2"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.name)}
                        className="text-semantic-danger hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
