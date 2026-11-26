from flask import Blueprint, jsonify, request
from sqlalchemy import case, func

from database import db
from models import Product
from validators import ValidationError, validate_product_payload


products_bp = Blueprint("products", __name__)


def build_search_response(products: list[Product], search_term: str) -> dict:
    lowered_term = search_term.lower()
    matches = []
    others = []

    for product in products:
        if lowered_term and lowered_term in product.name.lower():
            matches.append(product.to_dict())
        else:
            others.append(product.to_dict())

    ordered_products = matches + others if lowered_term else [product.to_dict() for product in products]

    return {
        "success": True,
        "query": search_term,
        "matches": matches,
        "others": others if lowered_term else [],
        "products": ordered_products,
        "matches_count": len(matches),
    }


@products_bp.route("/products", methods=["POST"])
def create_product():
    try:
        data = validate_product_payload(request.get_json(silent=True))
        product = Product(**data)
        db.session.add(product)
        db.session.commit()

        return (
            jsonify(
                {
                    "success": True,
                    "message": "Product created successfully.",
                    "product": product.to_dict(),
                }
            ),
            201,
        )
    except ValidationError as exc:
        db.session.rollback()
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Please correct the highlighted fields.",
                    "errors": exc.errors,
                }
            ),
            400,
        )
    except Exception:
        db.session.rollback()
        return (
            jsonify(
                {
                    "success": False,
                    "message": "An unexpected error occurred while creating the product.",
                }
            ),
            500,
        )


@products_bp.route("/products", methods=["GET"])
def get_products():
    try:
        products = Product.query.order_by(Product.id.desc()).all()
        return jsonify(
            {
                "success": True,
                "products": [product.to_dict() for product in products],
            }
        )
    except Exception:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Unable to fetch products.",
                }
            ),
            500,
        )


@products_bp.route("/products/search", methods=["GET"])
def search_products():
    try:
        search_term = request.args.get("name", "").strip()

        if not search_term:
            products = Product.query.order_by(Product.name.asc()).all()
            return jsonify(build_search_response(products, search_term))

        lowered_term = search_term.lower()
        lowered_name = func.lower(Product.name)

        ranking = case(
            (lowered_name.like(f"{lowered_term}%"), 0),
            (lowered_name.like(f"%{lowered_term}%"), 1),
            else_=2,
        )

        products = Product.query.order_by(ranking, Product.name.asc(), Product.id.desc()).all()
        return jsonify(build_search_response(products, search_term))
    except Exception:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Unable to search products.",
                }
            ),
            500,
        )
