import { useEffect } from "react";

/** Mantiene el título y la descripción de la pestaña según la ruta. */
export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title;
    if (!description) return;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
  }, [title, description]);
}
