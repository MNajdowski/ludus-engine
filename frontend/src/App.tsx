import { BrowserRouter, Routes, Route } from "react-router-dom";
import WorkspaceLayout from "./features/editor/WorkspaceLayout/WorkspaceLayout";
import Home from "./features/home/Home";
import { Layout } from "./components/Layout/Layout";

const App = () => {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:projectId" element={<WorkspaceLayout />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
};

export default App;
