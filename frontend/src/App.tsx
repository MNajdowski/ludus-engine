import { BrowserRouter, Routes, Route } from "react-router-dom";
import WorkspaceLayout from "./features/editor/WorkspaceLayout/WorkspaceLayout";
import Home from "./features/home/Home";
import Dialog from "./components/ui/Dialog/Dialog";
import useUIStore from "./store/useUI";

const App = () => {
  const { error, clearError, confirm, closeConfirm } = useUIStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:projectId" element={<WorkspaceLayout />} />
      </Routes>

      <Dialog 
        isOpen={!!error}
        onClose={clearError}
        title={error?.title || "Error"}
        message={error?.message || "An unexpected error occurred."}
        type="danger"
        confirmLabel="Close"
      />

      <Dialog 
        isOpen={!!confirm}
        onClose={closeConfirm}
        onConfirm={() => {
            confirm?.onConfirm();
            closeConfirm();
        }}
        title={confirm?.title || "Confirm"}
        message={confirm?.message || ""}
        type={confirm?.type || "confirm"}
        confirmLabel={confirm?.confirmLabel || "Confirm"}
      />
    </BrowserRouter>
  );
};

export default App;
