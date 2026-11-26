import { useState } from "react";
import Header from "./components/Header";
import AddProductPage from "./pages/AddProductPage";
import ViewProductsPage from "./pages/ViewProductsPage";

const NAV_ITEMS = [
  { id: "add", label: "Add Product" },
  { id: "view", label: "View Products" },
];

export default function App() {
  const [activeView, setActiveView] = useState("view");
  const [refreshVersion, setRefreshVersion] = useState(0);

  function handleProductCreated() {
    setRefreshVersion((currentVersion) => currentVersion + 1);
    setActiveView("view");
  }

  return (
    <div className="app-shell">
      <div className="page-glow page-glow-left" />
      <div className="page-glow page-glow-right" />

      <Header navItems={NAV_ITEMS} activeView={activeView} onChangeView={setActiveView} />

      <main className="main-layout">
        {activeView === "add" ? (
          <AddProductPage onProductCreated={handleProductCreated} />
        ) : (
          <ViewProductsPage refreshVersion={refreshVersion} />
        )}
      </main>
    </div>
  );
}
