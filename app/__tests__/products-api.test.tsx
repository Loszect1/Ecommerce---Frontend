import { render, screen } from "@testing-library/react";
import ProductsPage from "../products/page";

function mockJSONResponse(payload: unknown, init: { ok: boolean; status: number }) {
  return {
    ok: init.ok,
    status: init.status,
    headers: {
      get: (key: string) =>
        key.toLowerCase() === "content-type"
          ? "application/json; charset=utf-8"
          : null
    },
    json: async () => payload
  } as unknown as Response;
}

describe("/products (API wired)", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8080";
    global.fetch = jest.fn();
  });

  it("renders product list from backend", async () => {
    const payload = [
      {
        id: 1,
        slug: "minimalist-chair",
        name: "Minimalist Chair",
        description: "A calm chair.",
        price_cents: 12000,
        currency_code: "USD",
        main_image_url: null
      }
    ];

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockJSONResponse(payload, { ok: true, status: 200 })
    );

    const ui = await ProductsPage();
    render(ui);

    expect(screen.getByText("Minimalist Chair")).toBeInTheDocument();
    expect(screen.getByText(/\$120\.00/i)).toBeInTheDocument();
  });
});

