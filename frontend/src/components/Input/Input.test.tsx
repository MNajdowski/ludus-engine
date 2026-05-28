import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Input from "./Input";

describe("Input Component", () => {
  it("renders with a label", () => {
    render(<Input label="Username" />);
    expect(screen.getByText("Username")).toBeInTheDocument();
  });

  it("handles value changes", () => {
    const handleChange = vi.fn();
    render(<Input onChange={handleChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "test" } });
    expect(handleChange).toHaveBeenCalled();
  });

  it("calls onEnter when Enter key is pressed", () => {
    const handleEnter = vi.fn();
    render(<Input onEnter={handleEnter} />);
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(handleEnter).toHaveBeenCalledTimes(1);
  });

  it("calls onEscape when Escape key is pressed", () => {
    const handleEscape = vi.fn();
    render(<Input onEscape={handleEscape} />);
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(handleEscape).toHaveBeenCalledTimes(1);
  });

  it("renders error message", () => {
    render(<Input error="Invalid field" />);
    expect(screen.getByText("Invalid field")).toBeInTheDocument();
  });
});
