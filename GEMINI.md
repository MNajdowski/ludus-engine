# Ludus Engine Engineering Standards

This document defines the architectural and design standards for the Ludus Engine project. Adhere to these principles in all future sessions to maintain consistency.

## 1. Design System (CSS Primitives)

We use a centralized design system defined in `frontend/src/index.css`. Always use CSS variables instead of hardcoded values.

### Core Variables
- **Colors**: `--bg-app`, `--bg-surface`, `--accent`, `--accent-hover`, `--danger`, `--text-main`, `--text-muted`.
- **Spacing**: `--space-1` (4px), `--space-2` (8px), `--space-4` (16px), `--space-8` (32px), etc.
- **Layers**: `--z-sidebar`, `--z-header`, `--z-modal`, `--z-context-menu`.

## 2. Universal UI Components

Before building a new feature, check if a primitive exists in `frontend/src/components/ui/`.

### Layout & Structure
- **`<Layout />`**: Universal app shell containing Header, Footer, and global dialogs.
- **`<Container />`**: Use for centered, max-width content areas.
- **`<Stack />`**: The primary layout tool. Use `direction="vertical|horizontal"` and `gap={n}` for consistent spacing.
- **`<Grid />`**: Use for responsive tile layouts (e.g., project dashboards).

### Atoms & Molecules
- **`<Heading />` & `<Text />`**: Use for all typography. Support `variant="muted|accent|danger"` and `size="sm|base|lg"`.
- **`<Button />`**: Supports `variant="primary|secondary|ghost|danger"` and `size="sm|md|lg"`.
- **`<IconButton />`**: Standardized wrapper for icon-only actions.
- **`<Input />`**: Standardized text entry with `onEnter` and `onEscape` listeners.
- **`<Card />`**: Flexible container with `media`, `actions`, and `overlaid` support.

### Interaction & Feedback
- **`<Modal />`**: Base component for all overlays. Handles Esc key and backdrop blur.
- **`<Dialog />`**: Semantic confirm/alert dialogs. Use global `useUIStore.showConfirm()` instead of ad-hoc dialogs where possible.
- **`<LoadingState />` & `<ErrorState />`**: Standardized visual feedback for async operations.

## 3. State Management Standards

### Global State (Zustand)
- **`useProjectStore`**: Manages the active project, file tree, and tabs.
- **`useUIStore`**: Manages global overlays, errors, and confirmations.

### Data Fetching
- Use `useGet` for data. It returns `{ data, loading, error, refetch }`.
- Always handle the `loading` and `error` states using `<LoadingState />` and `<ErrorState />`.

## 4. Feature Organization

Keep components scoped within their feature folders (e.g., `features/explorer/`, `features/editor/`). Primitives that can be reused across the entire app **must** live in `features/ui/`.
