import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import LoginPage from "../login/page";
import RegisterPage from "../register/page";

const pushMock = jest.fn();
const refreshMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock
  })
}));

jest.mock("next/link", () => {
  return function MockLink(props: { href: string; children: React.ReactNode; className?: string }) {
    return (
      <a href={props.href} className={props.className}>
        {props.children}
      </a>
    );
  };
});

function mockJSONResponse(payload: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key: string) => (key.toLowerCase() === "content-type" ? "application/json" : null)
    },
    json: async () => payload
  } as unknown as Response;
}

describe("Auth pages", () => {
  beforeEach(() => {
    pushMock.mockClear();
    refreshMock.mockClear();
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8080";
    (global.fetch as unknown as jest.Mock) = jest.fn();
  });

  it("login submits and calls backend (mock fetch)", async () => {
    (global.fetch as unknown as jest.Mock).mockResolvedValueOnce(
      mockJSONResponse({
        user: { id: 1, email: "test@example.com", full_name: "Test User" },
        tokens: { access_token: "a", refresh_token: "r" }
      })
    );

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "StrongPassword123" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    const [url, options] = (global.fetch as unknown as jest.Mock).mock.calls[0] as [
      string,
      RequestInit | undefined
    ];

    expect(url).toBe("http://localhost:8080/api/v1/auth/login");
    expect(options?.method).toBe("POST");
    expect(options?.headers).toEqual(expect.objectContaining({ "Content-Type": "application/json" }));

    const parsedBody = JSON.parse(options?.body as string) as { email: string; password: string };
    expect(parsedBody.email).toBe("test@example.com");
    expect(parsedBody.password).toBe("StrongPassword123");

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/products"));
    expect(refreshMock).toHaveBeenCalled();
  });

  it("register submits and calls backend (mock fetch)", async () => {
    (global.fetch as unknown as jest.Mock).mockResolvedValueOnce(
      mockJSONResponse({
        user: { id: 1, email: "new@example.com", full_name: "New User" },
        tokens: { access_token: "a", refresh_token: "r" }
      })
    );

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "New User" } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "new@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "StrongPassword123" } });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    const [url, options] = (global.fetch as unknown as jest.Mock).mock.calls[0] as [
      string,
      RequestInit | undefined
    ];

    expect(url).toBe("http://localhost:8080/api/v1/auth/register");
    expect(options?.method).toBe("POST");

    const parsedBody = JSON.parse(options?.body as string) as {
      email: string;
      password: string;
      full_name: string;
    };
    expect(parsedBody.email).toBe("new@example.com");
    expect(parsedBody.full_name).toBe("New User");
    expect(parsedBody.password).toBe("StrongPassword123");

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/products"));
    expect(refreshMock).toHaveBeenCalled();
  });
});

