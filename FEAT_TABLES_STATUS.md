# Feature Status: Relational Dynamic Tables
**Current Branch:** `feature/relational-tables`

## ✅ Completed Tasks

### Backend (JSONB Architecture)
- **Refactored Models**: Moved from granular `TableCell` to `TableRow` with a JSONB `data` field.
- **Table/Column/Row CRUD**: Full API support for creating, updating (patched), and deleting.
- **Soft Deletes**: Implemented `is_deleted` flags across tables, columns, and rows for safety.
- **Relational Integrity**: Fixed ambiguous foreign keys and optimized queries using `col()`.
- **Persistence Fix**: Switched to `exclude_none=True` to ensure all fields (like `width`) save correctly even if they match defaults.
- **Migrations**: Database is up to date with the latest schema (including `file_id` for sheet association).

### Frontend (User Experience)
- **Command Stack**: Robust Undo/Redo system in `useProjectStore` covering all table actions.
- **DynamicTable UI**: 
    - Instant cell editing with debounced persistence.
    - Independent column resizing (fixed-width columns, no auto-shrinking).
    - Table renaming via double-click on header.
    - Table settings modal with deletion confirmation.
- **Row Management**:
    - Adding rows via `+` button.
    - Deleting rows via right-click or handle click.
    - Vertical row reordering via `dnd-kit` (local reorder).

## 🚀 Pending Tasks

### 1. Persistent Reordering
- **Current State**: Row reordering is local and supports Undo/Redo but isn't saved to the DB.
- **Action**: Implement a bulk `order_id` patch when dragging ends.

### 2. Nested Columns
- **Current State**: Model supports `parent_id`, but the UI renders a flat list.
- **Action**: Update `DynamicTable` to render hierarchical headers (e.g., Cost -> Minerals/Gas).

### 3. Relations & Hover Cards
- **Current State**: Relation column type exists.
- **Action**: Build the UI pill for relations and the lazy-loading hover card to see details of a referenced row (e.g., Building requirements for a Unit).

### 4. Schema Manager Expansion
- **Current State**: Modal lists columns and has a "Delete Table" button.
- **Action**: Add "Add Column" and "Hard Delete Column" (garbage collection) functionality.

### 5. Advanced Excel Features
- **Action**: Implement range selection and the "Drag-to-fill" handle for bulk data entry.
- **Action**: Implement the footer aggregation row (Sum/Average for numeric columns).

## 🛠 Tech Notes
- **Store**: `useProjectStore` is the source of truth; use `executeAction` for anything that needs Undo support.
- **Hooks**: Use `useUpdateColumn` and `useUpdateRow` from `domain.ts` for persistence.
