export default function AdminBar({ visible, count, onAdd, onReset, onLogout }) {
  return (
    <div className="admin-bar" hidden={!visible}>
      <span className="admin-bar-tag">
        <span className="admin-dot" aria-hidden="true" />
        Modo edición
      </span>
      <span className="admin-bar-count">
        {count} {count === 1 ? "producto" : "productos"}
      </span>
      <div className="admin-bar-actions">
        <button
          className="admin-action admin-action--main"
          type="button"
          onClick={onAdd}
        >
          + Nuevo producto
        </button>
        <button className="admin-action" type="button" onClick={onReset}>
          Restaurar
        </button>
        <button
          className="admin-action admin-action--out"
          type="button"
          onClick={onLogout}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
