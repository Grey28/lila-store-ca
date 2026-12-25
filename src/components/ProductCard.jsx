import Icon from "./Icon";
import RawSvg from "./RawSvg";
import { productIllustrations } from "../data/graphics";
import { formatPrice } from "../lib/format";

export default function ProductCard({
  product,
  favorite,
  isAdmin,
  onAdd,
  onQuickView,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  const illustration =
    productIllustrations[product.type] ||
    productIllustrations[Object.keys(productIllustrations)[0]];

  return (
    <article className="product">
      <div className="product-media">
        {product.badge && (
          <span
            className={`badge${product.badge === "Top" ? " badge--top" : ""}`}
          >
            {product.badge}
          </span>
        )}
        <button
          className="heart"
          type="button"
          aria-label={`${favorite ? "Quitar" : "Añadir"} ${product.name} ${
            favorite ? "de" : "a"
          } favoritos`}
          aria-pressed={favorite}
          onClick={() => onToggleFavorite(product)}
        >
          <Icon name={favorite ? "heart-filled" : "heart"} />
        </button>

        {product.image ? (
          <img
            className="product-img"
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <RawSvg markup={illustration} />
        )}

        <button
          className="quick"
          type="button"
          onClick={() => onQuickView(product)}
        >
          Vista rápida <Icon name="eye" />
        </button>
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)}</p>
        <button className="btn-add" type="button" onClick={() => onAdd(product)}>
          Agregar <Icon name="bag" />
        </button>
        {isAdmin && (
          <div className="admin-tools">
            <button
              type="button"
              className="admin-edit"
              onClick={() => onEdit(product)}
            >
              Editar
            </button>
            <button
              type="button"
              className="admin-del"
              onClick={() => onDelete(product)}
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
