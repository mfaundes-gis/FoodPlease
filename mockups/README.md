# Mockups (código exportado de Figma Make)

Cada carpeta es un prototipo independiente en **React + Vite + Tailwind**. No se conecta a la API: los datos son de ejemplo.

| Carpeta | App |
|---|---|
| `cliente/` | App móvil del cliente |
| `repartidor/` | App móvil del repartidor |
| `local/` | Panel web del local (restaurante) |

## Ejecutar un prototipo

Requiere Node.js 22.

```bash
cd mockups/cliente      # o repartidor / local
npm install        # o: pnpm install
npm run dev
```

Se abre en `http://localhost:5173`. En pantallas anchas se ve dentro de un marco de teléfono de 390 x 844.

## Cambio manual sobre lo exportado

En `cliente/src/index.css` se agregó una línea para que, en el carrito, el botón "Continuar al pago" quede sobre la barra de navegación inferior y no tapado por ella:

```css
.phone:has(.bottom-nav) .bottom-cta { bottom: 72px; padding-bottom: 12px; }
```

El resto del código es el que exportó Figma Make. Las carpetas `.figma/`, `AGENTS.md` y `CLAUDE.md` son archivos de apoyo de esa herramienta.
