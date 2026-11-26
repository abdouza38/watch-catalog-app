import ProductForm from "../components/ProductForm";

export default function AddProductPage({ onProductCreated }) {
  return (
    <div className="content-grid">
      <ProductForm onSuccess={onProductCreated} />

      <aside className="panel highlight-panel">
        <p className="eyebrow">Catalog Tips</p>
        <h2>Keep entries polished and consistent</h2>
        <ul className="tip-list">
          <li>Use a clear model name so search results stay accurate.</li>
          <li>Write concise descriptions that explain the watch style or standout features.</li>
          <li>Add a direct image URL to make every product card feel complete.</li>
        </ul>
      </aside>
    </div>
  );
}
