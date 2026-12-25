# Notas fijadas para Lila Store CA

## Si la web no carga (`ERR_CONNECTION_REFUSED`)

Los servidores en segundo plano pueden morir cuando se reinicia el entorno.
Cuando `http://localhost:5173/` o `http://127.0.0.1:4173/` no respondan,
ejecutar en la raíz del proyecto:

```powershell
.\iniciar.cmd
```

o, sin pausa desde automatizaciones/agentes:

```powershell
cmd.exe /c "iniciar.cmd nopause"
```

Esto relanza como procesos independientes:

- **5173** → `npm run dev -- --host 127.0.0.1` (Vite, desarrollo).
- **4173** → `python serve.py` (compilado de `dist/`).
- Si falta `dist/index.html`, compila antes con `npm run build`.

Es idempotente: si un puerto ya escucha, no lo vuelve a lanzar.

## Comandos útiles

- `npm run build` → regenera `dist/` (incluye los iconos de `public/`).
- `npm run dev` → servidor de desarrollo en primer plano.
- `python serve.py` → servidor de `dist/` en `http://127.0.0.1:4173/`.
