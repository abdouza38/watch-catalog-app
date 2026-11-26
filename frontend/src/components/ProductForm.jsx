import { useState } from "react";
import { createProduct } from "../api";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  image_url: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Description is required.";
  }

  if (!values.image_url.trim()) {
    errors.image_url = "Image URL is required.";
  } else {
    try {
      const url = new URL(values.image_url);
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.image_url = "Image URL must start with http:// or https://.";
      }
    } catch {
      errors.image_url = "Image URL must be valid.";
    }
  }

  const priceValue = Number(values.price);
  if (Number.isNaN(priceValue) || values.price === "") {
    errors.price = "Price must be a valid number.";
  } else if (priceValue <= 0) {
    errors.price = "Price must be greater than 0.";
  }

  return errors;
}

export default function ProductForm({ onSuccess }) {
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus({
        type: "error",
        message: "Please correct the form fields before submitting.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const payload = {
        ...formValues,
        price: Number(formValues.price),
      };

      const response = await createProduct(payload);
      setFormValues(EMPTY_FORM);
      setErrors({});
      setStatus({
        type: "success",
        message: response.message || "Product created successfully.",
      });
      onSuccess?.(response.product);
    } catch (error) {
      const backendErrors = error.payload?.errors || {};
      setErrors(backendErrors);
      setStatus({
        type: "error",
        message: error.message || "Unable to create the product.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="panel surface-panel">
      <div className="section-copy">
        <p className="eyebrow">Add Product</p>
        <h2>Register a new watch in the catalog</h2>
        <p>
          Fill in the details below. The form validates empty fields, price, and the image URL
          before sending data to the Flask API.
        </p>
      </div>

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            name="name"
            placeholder="Rolex Submariner"
            value={formValues.name}
            onChange={handleChange}
          />
          {errors.name ? <small className="field-error">{errors.name}</small> : null}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea
            name="description"
            rows="5"
            placeholder="A classic dive watch with a robust stainless steel case."
            value={formValues.description}
            onChange={handleChange}
          />
          {errors.description ? <small className="field-error">{errors.description}</small> : null}
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Price</span>
            <input
              type="number"
              min="0"
              step="0.01"
              name="price"
              placeholder="9999"
              value={formValues.price}
              onChange={handleChange}
            />
            {errors.price ? <small className="field-error">{errors.price}</small> : null}
          </label>

          <label className="field">
            <span>Image URL</span>
            <input
              type="url"
              name="image_url"
              placeholder="https://example.com/watch.jpg"
              value={formValues.image_url}
              onChange={handleChange}
            />
            {errors.image_url ? <small className="field-error">{errors.image_url}</small> : null}
          </label>
        </div>

        {status.message ? (
          <div className={status.type === "success" ? "status-banner success" : "status-banner error"}>
            {status.message}
          </div>
        ) : null}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving product..." : "Save Product"}
        </button>
      </form>
    </section>
  );
}
