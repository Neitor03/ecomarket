import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct } from "../api/api";

function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(price);
}

function ProductDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProduct(id);
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <p className="status-message">Cargando producto...</p>;
  }

  if (error) {
    return <p className="status-message error">Error: {error}</p>;
  }

  if (!product) {
    return <p className="status-message">Producto no encontrado.</p>;
  }

  return (
    <section className="card detail-card">
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p className="product-price">{formatPrice(product.price)}</p>
      <p className="product-stock">Stock disponible: {product.stock}</p>

      <div className="card-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onAddToCart(product)}
        >
          Agregar al carrito
        </button>
        <Link to="/" className="btn btn-secondary">
          Volver al catálogo
        </Link>
        <Link to={`/productos/${product.id}/editar`} className="btn btn-secondary">
          Editar producto
        </Link>
      </div>
    </section>
  );
}

export default ProductDetailPage;
