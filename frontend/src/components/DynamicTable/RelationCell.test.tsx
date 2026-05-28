import { render, screen } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";
import RelationCell from "./RelationCell";
import * as domainHooks from "../../api/hooks/domain";

vi.mock("../../api/hooks/domain", () => ({
  useGetRow: vi.fn(),
}));

describe("RelationCell TDD", () => {
  it("renders a loading state when fetching row", () => {
    vi.spyOn(domainHooks, "useGetRow").mockReturnValue({
      data: null,
      loading: true,
      error: null,
    } as any);

    render(<RelationCell targetRowId="row-abc" targetTableId="table-1" onSelect={vi.fn()} />);
    expect(screen.getByText("...")).toBeInTheDocument();
  });

  it("renders the referenced row name when loaded", () => {
    vi.spyOn(domainHooks, "useGetRow").mockReturnValue({
      data: { id: "row-abc", data: { name: "Related Row Name" } },
      loading: false,
      error: null,
    } as any);

    render(<RelationCell targetRowId="row-abc" targetTableId="table-1" onSelect={vi.fn()} />);
    expect(screen.getByText("Related Row Name")).toBeInTheDocument();
  });

  it("renders empty state if no targetRowId provided", () => {
    render(<RelationCell targetRowId={null} targetTableId="table-1" onSelect={vi.fn()} />);
    expect(screen.getByText("None")).toBeInTheDocument();
  });
});
