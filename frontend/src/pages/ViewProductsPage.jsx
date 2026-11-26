import $ from "jquery";
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, fetchProducts } from "../api";
import ProductCard from "../components/ProductCard";

export default function ViewProductsPage({ refreshVersion }) {
  const searchInputRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchMeta, setSearchMeta] = useState({
    term: "",
    matchCount: 0,
  });

  useEffect(() => {
    let isMounted = true;

    async function loadAllProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await fetchProducts();
        if (!isMounted) {
          return;
        }

        setProducts(response.products || []);
        setSearchMeta({ term: "", matchCount: 0 });
      } catch (requestError) {
        if (!isMounted) {
          return;
        }

        setError(requestError.message || "Unable to load products.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAllProducts();

    return () => {
      isMounted = false;
    };
  }, [refreshVersion]);

  useEffect(() => {
    const inputElement = searchInputRef.current;
    if (!inputElement) {
      return undefined;
    }

    const $input = $(inputElement);
    let debounceTimer = null;
    let pendingRequest = null;
    let isCancelled = false;

    const runSearch = () => {
      const searchTerm = inputElement.value.trim();
      clearTimeout(debounceTimer);

      debounceTimer = window.setTimeout(async () => {
        setError("");

        if (pendingRequest) {
          pendingRequest.abort();
          pendingRequest = null;
        }

        if (!searchTerm) {
          try {
            setLoading(true);
            const response = await fetchProducts();

            if (isCancelled) {
              return;
            }

            setProducts(response.products || []);
            setSearchMeta({ term: "", matchCount: 0 });
          } catch (requestError) {
            if (!isCancelled) {
              setError(requestError.message || "Unable to reload products.");
            }
          } finally {
            if (!isCancelled) {
              setLoading(false);
            }
          }

          return;
        }

        setLoading(true);

        pendingRequest = $.ajax({
          url: `${API_BASE_URL}/products/search`,
          method: "GET",
          data: { name: searchTerm },
          success: (response) => {
            if (isCancelled) {
              return;
            }

            setProducts(response.products || []);
            setSearchMeta({
              term: searchTerm,
              matchCount: response.matches_count || 0,
            });
            setLoading(false);
          },
          error: (xhr, status) => {
            if (status === "abort" || isCancelled) {
              return;
            }

            setError(xhr.responseJSON?.message || "Unable to search products.");
            setLoading(false);
          },
          complete: () => {
            pendingRequest = null;
          },
        });
      }, 220);
    };

    $input.on("input", runSearch);

    return () => {
      isCancelled = true;
      clearTimeout(debounceTimer);

      if (pendingRequest) {
        pendingRequest.abort();
      }

      $input.off("input", runSearch);
    };
  }, [refreshVersion]);

  const searchMessage = searchMeta.term
    ? `${searchMeta.matchCount} matching product${
        searchMeta.matchCount === 1 ? "" : "s"
      } shown first for "${searchMeta.term}".`
    : "Browse the full watch catalog below.";

  return (
    <section className="panel surface-panel">
      <div className="catalog-toolbar">
        <div className="section-copy">
          <p className="eyebrow">View Products</p>
          <h2>Explore the watch catalog</h2>
          <p>{searchMessage}</p>
        </div>

        <label className="search-field">
          <span>Search by name</span>
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Type to search watches..."
            aria-label="Search products by name"
          />
        </label>
      </div>

      {error ? <div className="status-banner error">{error}</div> : null}

      {loading ? (
        <div className="empty-state">
          <h3>Loading products...</h3>
          <p>The catalog is syncing with the backend.</p>
        </div>
      ) : null}

      {!loading && products.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p>Add your first watch from the Add Product tab to populate the catalog.</p>
        </div>
      ) : null}

      {!loading && products.length > 0 ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
