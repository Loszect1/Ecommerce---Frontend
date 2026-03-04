export type ApiErrorPayload = {
  error?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly payload?: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body" | "headers"> & {
  headers?: Record<string, string | undefined>;
  body?: unknown;
  token?: string;
  // Next.js extended fetch options (supported on server and client).
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

function joinURL(base: string, path: string): string {
  const b = base.replace(/\/+$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

async function safeReadJSON(res: Response): Promise<unknown | undefined> {
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) return undefined;
  try {
    return await res.json();
  } catch {
    return undefined;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) {
    throw new ApiError(
      "Missing NEXT_PUBLIC_API_BASE_URL. Set it to your backend URL (e.g. http://localhost:8080).",
      0
    );
  }

  const url = joinURL(base, path);

  const headers: Record<string, string> = Object.fromEntries(
    Object.entries(options.headers ?? {}).filter(([, v]) => v !== undefined) as [string, string][]
  );

  const method = (options.method ?? "GET").toUpperCase();
  const hasBody = options.body !== undefined && options.body !== null;
  const body = hasBody ? JSON.stringify(options.body) : undefined;

  if (hasBody) {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    ...options,
    method,
    headers,
    body
  });

  const payload = await safeReadJSON(res);

  if (!res.ok) {
    const message =
      (payload as ApiErrorPayload | undefined)?.error ??
      `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status, payload);
  }

  // Some endpoints might return no content.
  if (res.status === 204) {
    return undefined as T;
  }

  return payload as T;
}

