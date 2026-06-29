import { useState } from "react";
import { Link } from "react-router-dom";
import { createOrder } from "../api/api";
import CartItem from "../components/CartItem";

function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(price);
}

function CartPage({ cart, updateQty, removeFromCart, clearCart }) {
  const [customerMessage, setCustomerMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleConfirm = async () => {
    try {
      setSending(true);
      setError(null);
      setSuccess(null);

      const payload = {
        customerMessage: customerMessage.trim() || null,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const order = await createOrder(payload);
      clearCart();
      setCustomerMessage("");
      setSuccess({
        id: order.id,
        total: order.total,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (cart.length === 0 && !success) {
    return (
      <section>
        <h1>Carrito</h1>
        <p className="status-message">Tu carrito está vacío.</p>
        <Link to="/" className="btn btn-primary">
          Ir al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Carrito</h1>

      {success && (
        <div className="alert alert-success">
          <p>
            ¡Pedido confirmado! Orden #{success.id} — Total confirmado por el
            servidor: {formatPrice(success.total)}
          </p>
          <Link to="/ordenes" className="btn btn-primary">
            Ver historial de órdenes
          </Link>
        </div>
      )}

      {error && <p className="status-message error">{error}</p>}

      {cart.length > 0 && (
        <>
          <div className="cart-list">
            {cart.map((item) => (
              <CartItem
                key={item.product.id}
                item={item}
                onUpdateQty={updateQty}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          <p className="cart-total">
            Total estimado: <strong>{formatPrice(total)}</strong>
          </p>
          <p className="cart-note">
            El total final lo calcula el servidor al confirmar el pedido.
          </p>

          <label className="message-field">
            Mensaje personalizado (opcional)
            <textarea
              value={customerMessage}
              onChange={(e) => setCustomerMessage(e.target.value)}
              rows={3}
              placeholder="Ej: Entregar por la tarde, gracias!"
            />
          </label>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirm}
            disabled={sending || cart.length === 0}
          >
            {sending ? "Confirmando..." : "Confirmar pedido"}
          </button>
        </>
      )}
    </section>
  );
}

export default CartPage;
