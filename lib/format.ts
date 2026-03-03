export function formatMoneyFromCents(priceCents: number, currencyCode: string): string {
  const amount = priceCents / 100;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode || "USD"
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currencyCode || ""}`.trim();
  }
}

