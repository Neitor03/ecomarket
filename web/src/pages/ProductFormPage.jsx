import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createProduct, getProduct, updateProduct } from "../api/api";

function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const product = await getProduct(id);
        setName(product.name);
        setDescription(product.description || "");
        setPrice(String(product.price));
        setStock(String(product.stock));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEditing]);

  const validate = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = "El nombre es obligatorio";
    }
    const priceNum = parseFloat(price);
    if (!price || isNaN(priceNum) || priceNum <= 0) {
      errors.price = "El precio debe ser un número positivo";
    }
    const stockNum = parseInt(stock, 10);
    if (stock === "" || isNaN(stockNum) || stockNum < 0) {
      errors.stock = "El stock debe ser un entero mayor o igual a 0";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    const data = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      stock: parseInt(stock, 10),
    };

    try {
      setError(null);
      if (isEditing) {
        await updateProduct(id, data);
      } else {
        await createProduct(data);
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="status-message">Cargando producto...</p>;
  }

  return (
    <section className="card form-card">
      <h1>{isEditing ? "Editar producto" : "Nuevo producto"}</h1>

      {error && <p className="status-message error">{error}</p>}

      <form onSubmit={handleSubmit} className="product-form">
        <label>
          Nombre
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {validationErrors.name && (
            <span className="field-error">{validationErrors.name}</span>
          )}
        </label>

        <label>
          Descripción
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />
        </label>

        <label>
          Precio
          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          {validationErrors.price && (
            <span className="field-error">{validationErrors.price}</span>
          )}
        </label>

        <label>
          Stock
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
          {validationErrors.stock && (
            <span className="field-error">{validationErrors.stock}</span>
          )}
        </label>

        <div className="card-actions">
          <button type="submit" className="btn btn-primary">
            Guardar
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}

export default ProductFormPage;
