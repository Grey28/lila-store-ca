import Icon from "./Icon";
import { formatPrice } from "../lib/format";

export default function CartDrawer({
  open,
  cart,
  total,
  onIncrease,
  onDecrease,
  onRemove,
  onClose,
  onCheckout,
}) {
  return (
    <aside
      className={`drawer drawer--right${open ? " open" : ""}`}
      id="cartDrawer"
      aria-hidden={!open}
      aria-labelledby="cartTitle"
      inert={!open}
    >
      <div className="drawer-head">
        <h2 id="cartTitle">Tu carrito</h2>
        <button
          className="icon-btn"
          type="button"
          data-close
          aria-label="Cerrar carrito"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="cart-items">
        {cart.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-ico">
              <Icon name="bag" />
            </span>
            <p>Tu carrito está vacío</p>
            <span>Agrega tus favoritos y vuelve aquí ✨</span>
          </div>
        ) : (
          cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-thumb">
                {item.image ? (
                  <img src={item.image} alt="" />
                ) : (
                  <Icon name="bag" />
                )}
              </div>
              <div className="cart-info">
                <p className="cart-name">{item.name}</p>
                <div className="cart-row">
                  <div className="qty">
                    <button
                      type="button"
                      aria-label={`Quitar una unidad de ${item.name}`}
                      onClick={() => onDecrease(item)}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Añadir una unidad de ${item.name}`}
                      onClick={() => onIncrease(item)}
                    >
                      +
                    </button>
                  </div>
                  <strong className="cart-price">
                    {formatPrice(item.price * item.qty)}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                className="cart-del"
                aria-label={`Eliminar ${item.name} del carrito`}
                onClick={() => onRemove(item)}
              >
                <Icon name="trash" />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="cart-foot">
        <div className="cart-total">
          <span>Subtotal</span>
          <strong>{formatPrice(total)}</strong>
        </div>
        <button className="btn-primary" type="button" onClick={onCheckout}>
          Finalizar compra
          <Icon name="right" />
        </button>
        <p className="cart-hint">El envío se calcula al finalizar la compra</p>
      </div>
    </aside>
  );
}
