from decimal import Decimal, InvalidOperation
from urllib.parse import urlparse


class ValidationError(Exception):
    def __init__(self, errors: dict[str, str]):
        super().__init__("Validation failed.")
        self.errors = errors


def is_valid_http_url(value: str) -> bool:
    parsed = urlparse(value)
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def validate_product_payload(payload: dict | None) -> dict:
    if payload is None:
        raise ValidationError({"body": "A JSON request body is required."})

    name = str(payload.get("name", "")).strip()
    description = str(payload.get("description", "")).strip()
    image_url = str(payload.get("image_url", "")).strip()
    raw_price = payload.get("price", "")

    errors: dict[str, str] = {}

    if not name:
        errors["name"] = "Name is required."

    if not description:
        errors["description"] = "Description is required."

    if not image_url:
        errors["image_url"] = "Image URL is required."
    elif not is_valid_http_url(image_url):
        errors["image_url"] = "Image URL must start with http:// or https://."

    try:
        price = Decimal(str(raw_price))
        if price <= 0:
            errors["price"] = "Price must be greater than 0."
    except (InvalidOperation, TypeError, ValueError):
        errors["price"] = "Price must be a valid number."
        price = None

    if errors:
        raise ValidationError(errors)

    return {
        "name": name,
        "description": description,
        "price": float(price),
        "image_url": image_url,
    }
