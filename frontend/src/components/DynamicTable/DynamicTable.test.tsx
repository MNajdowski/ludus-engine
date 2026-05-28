import { render, screen, act } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import DynamicTable from "./DynamicTable";
import useProjectStore from "../../store/useProject";
import * as domainHooks from "../../api/hooks/domain";

// Mock dnd-kit to capture onDragEnd
vi.mock("@dnd-kit/core", async () => {
  const actual = await vi.importActual("@dnd-kit/core");
  return {
    ...actual,
    DndContext: ({ children, onDragEnd }: any) => (
      <div data-testid="dnd-context" onClick={() => onDragEnd({ active: { id: "row-1" }, over: { id: "row-2" } })}>
        {children}
      </div>
    ),
  };
});

// Mock the store
vi.mock("../../store/useProject", () => ({
  default: vi.fn(),
}));

// Mock the hooks
vi.mock("../../api/hooks/domain", () => ({
  useUpdateRow: () => ({ patch: vi.fn() }),
  useUpdateColumn: () => ({ patch: vi.fn() }),
  useUpdateTable: () => ({ patch: vi.fn() }),
  useDeleteTable: () => ({ remove: vi.fn() }),
  useCreateRow: () => ({ post: vi.fn() }),
  useDeleteRow: () => ({ remove: vi.fn() }),
  useBulkUpdateRows: vi.fn(),
}));

// Mock useUIStore
vi.mock("../../store/useUI", () => ({
  default: () => ({
    showConfirm: vi.fn(),
  }),
}));

describe("DynamicTable TDD - Row Reordering", () => {
  const mockTableId = "table-1";
  const mockRows = [
    { id: "row-1", table_id: mockTableId, order_id: 0, data: { name: "A" }, is_deleted: false },
    { id: "row-2", table_id: mockTableId, order_id: 1, data: { name: "B" }, is_deleted: false },
  ];
  const mockColumns = [
    { id: "col-1", table_id: mockTableId, parent_id: null, order_id: 0, field: "name", text: "Name", type: "string", width: 100, is_deleted: false },
  ];
  const mockTable = { id: mockTableId, name: "Test Table", order_id: 0, origin: { x: 0, y: 0 }, ui_metadata: {} };

  const mockPatchRows = vi.fn();
  const mockExecuteAction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useProjectStore as any).mockReturnValue({
      tables: [mockTable],
      columns: mockColumns,
      rows: mockRows,
      executeAction: mockExecuteAction,
      updateTable: vi.fn(),
      deleteTable: vi.fn(),
      addRow: vi.fn(),
      deleteRow: vi.fn(),
      reorderRows: vi.fn(),
      openContextMenu: vi.fn(),
    });

    vi.spyOn(domainHooks, "useBulkUpdateRows").mockReturnValue({
      patch: mockPatchRows,
      loading: false,
      error: null,
    } as any);
  });

  it("triggers bulk_update_rows when dragging ends", async () => {
    render(<DynamicTable tableId={mockTableId} />);

    // Trigger the mocked onDragEnd by clicking the dnd-context div
    const dndContext = screen.getByTestId("dnd-context");
    await act(async () => {
      dndContext.click();
    });

    // Check if executeAction was called (local update)
    expect(mockExecuteAction).toHaveBeenCalledWith(expect.objectContaining({
      type: 'REORDER_ROWS',
      tableId: mockTableId
    }));

    // Check if API was called (persistence)
    // In Red phase, this should FAIL
    expect(mockPatchRows).toHaveBeenCalledWith([
      { id: "row-2", order_id: 0 },
      { id: "row-1", order_id: 1 }
    ]);
  });

  it("renders nested column headers correctly", () => {
    const nestedColumns = [
        { id: "col-parent", table_id: mockTableId, parent_id: null, order_id: 0, field: "parent", text: "Parent", type: "string", width: 200, is_deleted: false },
        { id: "col-child-1", table_id: mockTableId, parent_id: "col-parent", order_id: 0, field: "child1", text: "Child 1", type: "string", width: 100, is_deleted: false },
        { id: "col-child-2", table_id: mockTableId, parent_id: "col-parent", order_id: 1, field: "child2", text: "Child 2", type: "string", width: 100, is_deleted: false },
    ];

    (useProjectStore as any).mockReturnValue({
        tables: [mockTable],
        columns: nestedColumns,
        rows: mockRows,
        executeAction: vi.fn(),
        updateTable: vi.fn(),
        deleteTable: vi.fn(),
        addRow: vi.fn(),
        deleteRow: vi.fn(),
        reorderRows: vi.fn(),
        openContextMenu: vi.fn(),
    });

    render(<DynamicTable tableId={mockTableId} />);

    expect(screen.getByText("Parent")).toBeInTheDocument();
    expect(screen.getByText("Child 1")).toBeInTheDocument();
    expect(screen.getByText("Child 2")).toBeInTheDocument();

    // Parent should have colSpan=2
    const parentHeader = screen.getByText("Parent").closest("th");
    expect(parentHeader).toHaveAttribute("colSpan", "2");
  });
});
