import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginPage from "@/app/login/page";

describe("LoginPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders sign-in form by default and toggles password visibility", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("tab", { name: "Sign In", selected: true })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Create Account", selected: false })
    ).toBeInTheDocument();

    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("switches to Create Account tab and validates required fields", () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole("tab", { name: "Create Account" }));
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "A" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Full name must be at least 2 characters long."
    );
  });

  it("submits registration and displays success feedback", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<LoginPage />);
    fireEvent.click(screen.getByRole("tab", { name: "Create Account" }));

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Dr. Aarav Sharma" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "aarav@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Clinical123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Account created successfully! Please sign in with your email and password."
      );
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/register",
      expect.objectContaining({ method: "POST" })
    );
  });
});
