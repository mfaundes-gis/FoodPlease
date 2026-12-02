# Prompts de Figma Make para FoodPlease (APTC106 · S9) – versión liviana

Pensada para la versión gratuita de Figma Make: **un prompt por app y un solo retoque acotado**. El prompt inicial de la app del cliente ya dio un buen resultado, por lo que no se aplican refinamientos que cambien su estilo.

Identidad común de las tres apps: marca **FoodPlease**, burdeos **#7A1F2B**, fondo blanco cálido, esquinas redondeadas, logo "FP", textos en español de Chile y precios en CLP sin decimales (`$3.500`). Es un mockup: solo navegación, sin lógica.

Regla de la S3: **el cliente nunca ve productos agotados** (equivale a `GET /products?only_available=true`). Solo el panel del local los muestra, con el interruptor "Disponible".

Orden y prioridad: **A** (cliente, ya hecho) → **B** (repartidor) → **C** (panel del local, opcional si se acaban los créditos).

---

## A. App del CLIENTE

### A1 · Prompt inicial (ya usado)

```
Create a mobile food-delivery app mockup (customer app) called "FoodPlease" with a clean modern UI. All interface text must be in Spanish (Chile) and prices in Chilean pesos without decimals, formatted like $3.500.

Include these screens: login, sign up, home with delivery address selector (address suggested by GPS), search bar, promotional banner and horizontal category chips (Principal, Bebida, Postre), restaurant menu listing with product cards, product detail page, cart, checkout summary with integrated card payment, order tracking screen with a live map and a status stepper (Recibido, En preparación, Listo, En camino, Entregado), delivery confirmation screen (a 4-digit code the customer gives to the courier), rating / complaint screen, and a profile / orders history page.

Use a minimalist style, deep burgundy accent color (#7A1F2B), warm white background, rounded cards, bottom navigation (Inicio, Buscar, Carrito, Pedidos, Perfil) and clear CTA buttons. Keep this mobile-sized (390x844).

Use realistic placeholder food photos and these products from the restaurant "La Picada de Don Tito": Completo italiano $3.500 (Vienesa, palta, tomate y mayonesa), Empanada de pino $2.800 (Horneada), Churrasco italiano $5.200, Bebida 350 ml $1.500, Jugo natural 400 ml $1.800. Customers only see products that are in stock: "Mote con huesillo" is out of stock, so it must NOT appear in the customer menu.

Prototype only: make the navigation between screens clickable, with no real logic.
```

### A2 · (Opcional) Un único retoque, solo si falta

Antes de usarlo, recorre la app y revisa si el carrito ya muestra el aviso de producto agotado y si el seguimiento ya tiene el avance de 5 estados. Si ya están, **no gastes este prompt**.

```
Make a small, targeted update. Keep the Login and Sign up screens and the overall visual style exactly as they are now (same colors, fonts, photos and layout). Do not change any other screen.

Only do this:
1. In the cart, show one item in a warning state: the row is highlighted with the message "Este producto se agotó" and a "Quitar" button, and the "Pagar" button is disabled until it is removed.
2. On the order tracking screen, make sure a vertical stepper with the five states (Recibido, En preparación, Listo, En camino, Entregado) and the courier on the map are clearly visible.
```

### Si el login se te estropeó

Primero prueba restaurar la versión anterior desde el historial de versiones del proyecto (puede variar según tu plan). Si no puedes, usa este prompt, que describe el diseño original:

```
Restore the Login screen to its previous design and change nothing else: a food photo header at the top with the burgundy "FP" logo badge and the text "Tu antojo, en camino." over the photo; below it the small label "BIENVENIDO A", the title "FoodPlease" in burgundy, the line "Comida rica, cerca de ti y sin vueltas."; email and password fields with labels, a "¿Olvidaste tu contraseña?" link, a large burgundy "Iniciar sesión" button and the text "¿Aún no tienes cuenta? Crear cuenta".
```

---

## B. App del REPARTIDOR (proyecto nuevo)

```
Create a mobile app mockup for delivery couriers called "FoodPlease Repartidor". Use the same visual identity as the FoodPlease customer app: deep burgundy (#7A1F2B) primary color, warm off-white background, rounded 16px buttons and inputs, clean modern sans-serif typography and a small burgundy "FP" logo badge. All text in Spanish (Chile); money in Chilean pesos without decimals, like $2.500. Keep this mobile-sized (390x844).

Include only these 5 screens:
1. Home: a big "Disponible / No disponible" toggle and a map of the nearby area, with bottom navigation (Inicio, Pedidos, Ganancias, Perfil).
2. New order offer: a full-screen card with the restaurant "La Picada de Don Tito", pickup distance, delivery distance, estimated earnings, a countdown ring, a big "Aceptar" button and a secondary "Rechazar".
3. Active order: the map taking most of the screen, a step progress (Ir al local, Retirar, Ir al cliente, Entregar) and a bottom sheet with the address, order number, a call button and one primary action. Show a small banner "Sin conexión: tus datos se sincronizarán al recuperar la señal".
4. Delivery confirmation: a numeric keypad to enter the customer's 4-digit code, an alternative "Tomar foto" option and a success state.
5. Earnings: today and this week totals and a simple list of completed deliveries.

Use large tap targets for one-handed use. Prototype only: clickable navigation between screens, no real logic.
```

---

## C. PANEL DEL LOCAL (proyecto nuevo, opcional)

```
Create a responsive web dashboard mockup (desktop 1440x900) for restaurants called "FoodPlease Local". Use the same visual identity as the FoodPlease customer app: deep burgundy (#7A1F2B) accent, warm off-white background, rounded corners, clean modern sans-serif typography and a small burgundy "FP" logo badge. All text in Spanish (Chile); prices in Chilean pesos without decimals, like $3.500. Left sidebar with: Pedidos, Menú.

Include only these 3 screens:
1. Orders board with three columns (Recibido, En preparación, Listo), 2 or 3 order cards each. One new order is highlighted with a bell icon (sound alert). Cards have the buttons "Aceptar", "Marcar como listo" and "Imprimir comanda".
2. Menu management: a table with the columns Nombre, Categoría, Precio, Disponible (a toggle switch; off means "Agotado") and Acciones (editar, eliminar), plus a search box and a "Nuevo producto" button. Products: Completo italiano $3.500 (principal), Empanada de pino $2.800 (principal), Bebida 350 ml $1.500 (bebida), Mote con huesillo $2.000 (postre, Agotado).
3. Product form in a side panel with exactly these fields: Nombre, Descripción, Precio (CLP), Categoría (principal, bebida, postre) and Disponible (toggle), with Guardar and Cancelar buttons.

Prototype only: clickable navigation between screens, no real logic.
```

---

## D. Refinamientos de pulido (repartidor y local)

Un solo prompt por app, para ordenar espaciado, alineación y jerarquía sin tocar el contenido. Si algo te molesta en particular, agrega al final una línea `Specifically: ...` (por ejemplo, `Specifically: the bottom sheet overlaps the bottom navigation on the active order screen.`).

### D1 · Repartidor

```
Refine only the visual polish of this courier app. Keep all screens, content, flow, colors and brand identity exactly as they are; do not add or remove screens or features.

Fix and unify:
- spacing and alignment on an 8px grid: the same 20px side margins on every screen and consistent gaps between blocks
- one typography scale: screen titles 24px bold, section titles 16px semibold, body 14px, secondary text 12px; no text cut off, overlapping or wrapping badly
- buttons: a single primary style (filled burgundy #7A1F2B, white text, 56px high, 16px radius) and a single secondary style (outlined); only one primary action per screen
- cards and bottom sheets: the same corner radius, subtle shadow and padding
- map screens: floating controls must not cover the main content, and the bottom sheet must not overlap the bottom navigation
- bottom navigation identical on every screen, with the active tab clearly highlighted
- one icon set at a consistent size (24px) and tap targets of at least 48px
- readable contrast on map overlays and on the burgundy buttons
```

### D2 · Panel del local

```
Refine only the visual polish of this restaurant dashboard. Keep all screens, content, flow, colors and brand identity exactly as they are; do not add or remove screens or features.

Fix and unify:
- 8px grid: consistent sidebar width, page padding (32px) and gaps between sections; the page title and its main action button aligned on the same row
- orders board: three columns of equal width with aligned tops; order cards with the same internal structure (order number, time, items, total, actions); the new order highlighted with a burgundy border instead of a different layout
- menu table: header row with a light background, consistent row height (56px), text columns aligned left and prices aligned right, toggles and action icons vertically centered, "Agotado" shown as a small grey chip
- product form side panel: labels above the fields, equal field heights, consistent spacing; "Guardar" as the only primary button and "Cancelar" as secondary
- typography scale: page titles 24px, section titles 16px, table and body text 14px, secondary text 12px; no text cut off or overlapping
- active sidebar item clearly highlighted; consistent icons (20px)
- accessible contrast on all text and buttons
```

---

## Ajustes finos (si algo cambia sin que lo pidas)

```
Keep the current structure and only refine the requested screen. Do not change any other screen.
```
```
Only change the texts of this screen to natural Spanish (Chile); do not change the layout.
```

## Capturas para el informe

| App | Capturas |
|---|---|
| Cliente | Login (la versión original) · Inicio/menú · Carrito · Seguimiento |
| Repartidor | Oferta de pedido · Pedido activo con mapa · Confirmación de entrega |
| Local | Tablero de pedidos · Gestión del menú |
