function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(price);
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function OrderCard({ order }) {
  return (
    <article className="card order-card">
      <header className="order-header">
        <h3>Orden #{order.id}</h3>
        <span className="order-date">{formatDate(order.createdAt)}</span>
      </header>

      {order.customerMessage && (
        <p className="order-message">
          <strong>Mensaje:</strong> {order.customerMessage}
        </p>
      )}

      <p className="order-total">
        <strong>Total:</strong> {formatPrice(order.total)}
      </p>

      <ul className="order-items">
        {order.items.map((item) => (
          <li key={`${order.id}-${item.productId}`}>
            {item.productName} — {item.quantity} × {formatPrice(item.unitPrice)}{" "}
            = {formatPrice(item.subtotal)}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default OrderCard;
