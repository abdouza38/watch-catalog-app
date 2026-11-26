export default function Header({ navItems, activeView, onChangeView }) {
  return (
    <header className="topbar">
      <div className="brand-block">
        <p className="eyebrow">Watch Products Catalog</p>
        <h1>Curate your watch collection with a clean, live catalog.</h1>
        <p className="lead-copy">
          Add new products in seconds, then browse the collection in a responsive card layout
          with instant search.
        </p>
      </div>

      <nav className="nav-pills" aria-label="Catalog navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === activeView ? "nav-pill active" : "nav-pill"}
            onClick={() => onChangeView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
