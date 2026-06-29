import { Link } from "react-router-dom";

function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(price);
}

function ProductCard({ product, onAddToCart, onDelete }) {
  return (
    <article className="card product-card">
      <h3>{product.name}</h3>
      <p className="product-description">{product.description}</p>
      <p className="product-price">{formatPrice(product.price)}</p>
      <p className="product-stock">Stock: {product.stock}</p>
      <div className="card-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onAddToCart(product)}
        >
          Agregar al carrito
        </button>
        <Link to={`/productos/${product.id}`} className="btn btn-secondary">
          Ver detalle
        </Link>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onDelete(product.id)}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
