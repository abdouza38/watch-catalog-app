import { useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="product-card">
      <div className="product-card-media">
        {imageFailed ? (
          <div className="image-fallback" aria-hidden="true">
            <span>Timepiece</span>
          </div>
        ) : (
          <img
            src={product.image_url}
            alt={product.name}
            onError={() => setImageFailed(true)}
            loading="lazy"
          />
        )}
      </div>

      <div className="product-card-body">
        <div className="product-card-heading">
          <h3>{product.name}</h3>
          <p>{currencyFormatter.format(product.price)}</p>
        </div>
        <p className="product-description">{product.description}</p>
      </div>
    </article>
  );
}
