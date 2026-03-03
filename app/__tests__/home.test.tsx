import { render, screen } from "@testing-library/react";
import HomePage from "../page";

describe("HomePage", () => {
  it("renders hero title and CTA", () => {
    render(<HomePage />);
    expect(
      screen.getByText(/A calm, modern store designed for long browsing/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Shop products/i)).toBeInTheDocument();
  });
});

