import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, deleteProduct } from "../api/api";
import ProductCard from "../components/ProductCard";

function CatalogPage({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) {
      return;
    }
    try {
      await deleteProduct(id);
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="status-message">Cargando catálogo...</p>;
  }

  if (error) {
    return <p className="status-message error">Error: {error}</p>;
  }

  return (
    <section>
      <div className="page-header">
        <h1>Catálogo ecológico</h1>
        <Link to="/productos/nuevo" className="btn btn-primary">
          Nuevo producto
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="status-message">No hay productos en el catálogo.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default CatalogPage;
