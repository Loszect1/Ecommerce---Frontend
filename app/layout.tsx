import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Louis Shop",
  description: "Modern eCommerce built with Next.js and Go backend."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-base text-text-primary">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-slate-200 bg-surface">
            <div className="container-page flex items-center justify-between py-4 gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold tracking-tight">Louis Shop</span>
              </div>
              <div className="flex-1 max-w-xl">
                <input
                  type="search"
                  placeholder="Search products..."
                  className="w-full rounded-full border border-slate-200 bg-surface-muted px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                />
              </div>
              <nav className="flex items-center gap-4 text-sm">
                <a href="/products" className="hover:text-brand-dark">
                  Products
                </a>
                <a href="/cart" className="hover:text-brand-dark">
                  Cart
                </a>
                <a href="/admin/products" className="hover:text-brand-dark">
                  Admin
                </a>
                <a href="/login" className="hover:text-brand-dark">
                  Login
                </a>
              </nav>
            </div>
          </header>
          <main className="flex-1 bg-base">
            <div className="container-page py-8">{children}</div>
          </main>
          <footer className="border-t border-slate-200 bg-surface text-xs text-text-muted">
            <div className="container-page py-4 flex justify-between">
              <span>© {new Date().getFullYear()} Louis Shop.</span>
              <span>Built with care for long sessions, low eye strain.</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}

