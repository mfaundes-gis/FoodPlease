# FoodPlease · App del cliente (S11)

Prototipo funcional de la app del cliente. Es **React + Vite empaquetado con Capacitor**, un framework
híbrido: el mismo código se despliega como sitio web y se compila como app **Android e iOS**.
Se construyó sobre el mockup de Figma Make (`../mockups/cliente`) y se conectó a la API FastAPI del repositorio.

## Qué funciona

| Flujo | Cómo funciona |
|---|---|
| Registro e inicio de sesión | `POST /auth/register`, `POST /auth/login`; con **Recordarme** la sesión se restaura al reabrir la app (localStorage), sin marcarla dura hasta cerrarla (sessionStorage) |
| Dirección de entrega | Se escribe o se toma del GPS del dispositivo (coordenadas + referencia); queda guardada en el dispositivo |
| Menú | `GET /products?only_available=true`: el cliente nunca ve productos agotados |
| Búsqueda y categorías | `GET /products?q=...` y filtro por categoría |
| Carrito y pago | Carrito local con totales; al abrirlo o al pagar se revisa el menú y se sacan los productos agotados con un aviso. El pago está **simulado** (no hay cobro real) |
| Pedido | `POST /orders` calcula el total en el servidor y genera el código de entrega |
| Seguimiento | Consulta `GET /orders/{id}` cada 4 s; el estado lo avanza el local desde su panel |
| Código de entrega y evaluación | Código de 4 dígitos desde la API; `POST /orders/{id}/rating` solo si el pedido fue entregado |
| Historial | `GET /orders` separa pedidos en curso y entregados |
| Sin conexión | Franja "Sin conexión" mientras el dispositivo no tiene red (eventos `online`/`offline`) |
| Panel del local | La cuenta del personal (`is_staff`) abre un panel web: pedidos por estado (`GET /local/orders`, refresco cada 5 s), botón para avanzar cada pedido y disponibilidad del menú |

## Ejecutar en local

Necesitas Node.js 22 y la API corriendo (ver el README de la raíz).

```bash
cd cliente-app
cp .env.example .env      # VITE_API_URL=http://localhost:8000
npm install
npm run dev               # http://localhost:5173
```

## Compilar como app móvil (Capacitor)

```bash
npm run build
npx cap sync              # copia dist/ a android/ e ios/
npx cap open android      # abre Android Studio (necesita Android SDK)
npx cap add ios           # solo en Mac, luego: npx cap open ios
```

La carpeta `android/` ya está generada en el repositorio. En el celular la app llama a la API por HTTPS,
por eso `VITE_API_URL` debe apuntar a la URL pública de Render antes de hacer `npm run build`.

### Generar la APK desde la terminal (WSL)

La APK publicada en el release `v1.0-s11` se generó así. Gradle 8.11 necesita **Java 17 o 21**
(el Java 25 que trae Android Studio no sirve para este proyecto):

```bash
VITE_API_URL=https://foodplease-api.onrender.com npm run build
npx cap sync android
cd android
JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 ANDROID_HOME=$HOME/android-sdk ./gradlew assembleDebug
# resultado: android/app/build/outputs/apk/debug/app-debug.apk
```

`ANDROID_HOME` debe tener la licencia del SDK aceptada (`licenses/android-sdk-license`, se copia desde
el SDK de Android Studio); Gradle descarga solo la plataforma 35 y las build-tools que falten.
La APK es **debug** (firmada con la clave de desarrollo): se instala fuera de Google Play. Para publicarla
en la tienda haría falta una firma release con una clave propia.

## Despliegue web (Vercel)

1. Vercel > Add New Project > importar el repositorio.
2. **Root Directory:** `cliente-app` (Framework: Vite, se detecta solo).
3. Variable de entorno `VITE_API_URL` = URL pública de la API en Render (sin `/` al final).
4. Deploy.

## Limitaciones conocidas

- El plan gratuito de Render duerme la API tras inactividad (la primera petición tarda unos segundos) y
  **SQLite no es persistente**: al reiniciar se pierden usuarios y pedidos, pero el menú se vuelve a cargar solo.
- Las direcciones, el pago y el mapa de seguimiento son datos de ejemplo.
- El avance de estados no tiene control de roles: queda para el panel del local y la app del repartidor.
