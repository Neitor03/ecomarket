function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(price);
}

function CartItem({ item, onUpdateQty, onRemove }) {
  const subtotal = item.product.price * item.quantity;

  return (
    <article className="card cart-item">
      <div className="cart-item-info">
        <h3>{item.product.name}</h3>
        <p>Precio unitario: {formatPrice(item.product.price)}</p>
      </div>
      <div className="cart-item-controls">
        <label>
          Cantidad
          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) =>
              onUpdateQty(item.product.id, parseInt(e.target.value, 10) || 1)
            }
          />
        </label>
        <p className="cart-subtotal">Subtotal: {formatPrice(subtotal)}</p>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onRemove(item.product.id)}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

export default CartItem;
