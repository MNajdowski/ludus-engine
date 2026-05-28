import { render, screen, fireEvent } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";
import RelationSelect from "./RelationSelect";
import * as domainHooks from "../../api/hooks/domain";

vi.mock("../../api/hooks/domain", () => ({
  useSearchRows: vi.fn(),
}));

describe("RelationSelect TDD", () => {
  it("renders search results from API", () => {
    vi.spyOn(domainHooks, "useSearchRows").mockReturnValue({
      data: [
        { id: "row-1", data: { name: "Warrior" } },
        { id: "row-2", data: { name: "Mage" } }
      ],
      loading: false,
      error: null,
    } as any);

    const handleSelect = vi.fn();
    render(<RelationSelect tableId="target-table" onSelect={handleSelect} />);

    // Type something to trigger search (mock already returns data for any q in this simple test)
    const input = screen.getByPlaceholderText(/Search/i);
    fireEvent.change(input, { target: { value: "War" } });

    expect(screen.getByText("Warrior")).toBeInTheDocument();
    expect(screen.getByText("Mage")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Warrior"));
    expect(handleSelect).toHaveBeenCalledWith("row-1");
  });
});
