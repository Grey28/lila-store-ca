import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { MAX_IMAGE_BYTES, prepareImage } from "../lib/images";
import { PRODUCT_BADGES } from "../data/products";

const emptyForm = {
  name: "",
  ref: "",
  price: "",
  badge: "",
  image: "",
};

export default function ProductModal({
  open,
  product,
  onClose,
  onSave,
  notify,
}) {
  const [form, setForm] = useState(emptyForm);
  const fileRef = useRef(null);
  const nameRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: product?.name || "",
      ref: product?.ref || "",
      price: product?.price ?? "",
      badge: product?.badge || "",
      image: product?.image || "",
    });
    if (fileRef.current) fileRef.current.value = "";
    const timer = setTimeout(() => nameRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [open, product]);

  const change = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Selecciona un archivo de imagen.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      notify("La imagen es muy pesada. Usa una de menos de 12 MB.");
      event.target.value = "";
      return;
    }
    try {
      const image = await prepareImage(file);
      setForm((current) => ({ ...current, image }));
      notify("Imagen lista para guardar");
    } catch {
      notify("No se pudo leer esa imagen. Prueba con otra.");
      event.target.value = "";
    }
  };

  const clearImage = () => {
    setForm((current) => ({ ...current, image: "" }));
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    if (!name || !Number.isFinite(price) || price < 0) return;

    onSave({
      name,
      ref: form.ref.trim() || "SIN-REF",
      price: Math.round(price),
      badge: form.badge,
      image: form.image,
    });
  };

  return (
    <div
      className="admin-overlay"
      id="adminOverlay"
      hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adminTitle"
      >
        <div className="admin-dialog-head">
          <h2 id="adminTitle">
            {product ? "Editar producto" : "Nuevo producto"}
          </h2>
          <button
            className="icon-btn"
            type="button"
            aria-label="Cerrar edición de producto"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Nombre del producto</span>
            <input
              ref={nameRef}
              value={form.name}
              onChange={change("name")}
              required
              maxLength={60}
              placeholder="Bolsa Moño Pequeña"
            />
          </label>

          <div className="admin-grid">
            <label className="field">
              <span>Referencia</span>
              <input
                value={form.ref}
                onChange={change("ref")}
                maxLength={20}
                placeholder="LM-01"
              />
            </label>
            <label className="field">
              <span>Precio (COP)</span>
              <input
                type="number"
                value={form.price}
                onChange={change("price")}
                required
                min="0"
                step="100"
                placeholder="89900"
              />
            </label>
          </div>

          <label className="field">
            <span>Etiqueta</span>
            <select value={form.badge} onChange={change("badge")}>
              <option value="">Sin etiqueta</option>
              {PRODUCT_BADGES.map((badge) => (
                <option key={badge} value={badge}>
                  {badge}
                </option>
              ))}
            </select>
          </label>

          <div className="field">
            <span id="fImageLabel">Imagen del producto</span>
            <input
              ref={fileRef}
              className="admin-file"
              type="file"
              accept="image/*"
              aria-labelledby="fImageLabel"
              onChange={handleFile}
            />
          </div>
          <p className="admin-hint">
            JPG, PNG o WebP. La imagen se ajusta sola para ocupar poco espacio.
          </p>

          <div className="admin-preview" aria-hidden="true">
            {form.image ? (
              <img className="admin-preview-img" src={form.image} alt="" />
            ) : (
              <span className="admin-preview-empty">Sin imagen</span>
            )}
          </div>

          <button
            type="button"
            className="admin-img-clear"
            hidden={!form.image}
            onClick={clearImage}
          >
            Quitar imagen
          </button>

          <div className="admin-form-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Guardar producto
            </button>
          </div>
          <p className="admin-hint">
            Los cambios se guardan en este navegador. Puedes volver al catálogo
            original con "Restaurar".
          </p>
        </form>
      </div>
    </div>
  );
}
