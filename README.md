# FoodPlease (APTC106) · API FastAPI + app del cliente

API REST con **FastAPI + SQLite (SQLAlchemy)**. Toma la estructura del ejemplo de clases
(`Unidad 2/fastapi/main.py`, CRUD de items en MongoDB) y la adapta al menú de FoodPlease.

## Probar la app

| | Enlace |
|---|---|
| App web (Vercel) | https://foodplease-cliente.vercel.app |
| API y documentación (Render) | https://foodplease-api.onrender.com/docs |
| **App Android (APK)** | [Descargar FoodPlease-v1.0.apk](https://github.com/mfaundes-gis/FoodPlease/releases/latest/download/FoodPlease-v1.0.apk) · [ver release](https://github.com/mfaundes-gis/FoodPlease/releases/latest) |

**Instalar la APK:** descargarla en el celular (Android 6.0 o superior), abrirla y permitir
"instalar apps de origen desconocido" cuando Android lo pida. Es una compilación de prueba (debug),
no publicada en Google Play. Usa la misma API de Render que la app web: la primera petición puede tardar
cerca de un minuto si el servidor gratuito estaba dormido.

## Estructura

```
FoodPlease/
├── app/
│   ├── database.py   # conexión a SQLite y get_db (una sesión por petición)
│   ├── models.py     # TABLAS (SQLAlchemy): categories, products, users, orders, order_items
│   ├── schemas.py    # DATOS que entran/salen de la API (Pydantic)
│   ├── security.py   # hash de contraseñas y tokens de sesión
│   ├── seed.py       # menú de ejemplo que se carga si la base está vacía
│   └── main.py       # app y endpoints
├── tests/            # pruebas (BD en memoria): productos, usuarios y pedidos
├── cliente-app/      # S11: app del cliente (React + Vite + Capacitor), conectada a la API
├── mockups/          # S9: código exportado de Figma Make (cliente, repartidor y local)
├── docs/mockups/     # S9: prompts de Figma Make y capturas
├── render.yaml       # S11: despliegue de la API en Render
├── foodplease.db     # se crea sola al iniciar
└── requirements.txt
```

## Ejecutar (WSL)

```bash
source .fastapi/bin/activate
pip install -r requirements.txt
fastapi dev app/main.py        # o: uvicorn app.main:app --reload
```

Abrir http://127.0.0.1:8000/docs → endpoint → *Try it out* → *Execute*.
Orden sugerido: crear una categoría (`POST /categories`) y luego productos.

Pruebas: `pip install pytest` y `python -m pytest -v` (13 pruebas: CRUD, validaciones, usuarios, flujo completo de pedido, panel del local y permisos)

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| POST / GET | `/categories` | Crear (solo personal del local) / listar categorías |
| POST | `/products` | Crear producto (solo personal del local) |
| GET | `/products` | Listar (`q`, `category_id`, `only_available`, `skip`, `limit`) |
| GET | `/products/{id}` | Obtener uno |
| PUT | `/products/{id}` | Reemplazar (solo personal del local) |
| PATCH | `/products/{id}/availability` | Marcar disponible / agotado (solo personal del local) |
| DELETE | `/products/{id}` | Eliminar (solo personal del local) |
| POST | `/auth/register` · `/auth/login` | Crear cuenta / iniciar sesión (devuelve un token) |
| GET | `/auth/me` | Datos del usuario con sesión |
| POST | `/orders` | Crear pedido (requiere sesión; rechaza productos agotados; genera código de entrega) |
| GET | `/orders` · `/orders/{id}` | Pedidos del usuario / detalle |
| PATCH | `/orders/{id}/status` | Avanzar el estado (solo personal del local): received → preparing → ready → on_the_way → delivered |
| GET | `/local/orders` | Panel del local: pedidos de todos los clientes, con filtro `?status=` (solo personal del local) |
| POST | `/orders/{id}/rating` | Evaluar un pedido entregado (1 a 5) |

El token se envía como `Authorization: Bearer <token>`; en `/docs` se usa con el botón **Authorize**.

**Personal del local:** leer el menú es público, pero crearlo, editarlo o borrarlo, y avanzar el estado
de los pedidos, exige una cuenta con `is_staff`. Al iniciar sesión con esa cuenta en la app se abre el
**panel del local** (pedidos en columnas por estado y disponibilidad del menú) en vez de la app del cliente. Esa cuenta no se obtiene registrándose: la API la crea al iniciar con las variables
`STAFF_EMAIL` y `STAFF_PASSWORD` (en local: `STAFF_EMAIL=... STAFF_PASSWORD=... fastapi dev app/main.py`).
Si no están definidas, nadie puede modificar el menú por la API.
Al iniciar con la base vacía se carga el menú de ejemplo (`app/seed.py`).

## Despliegue en la nube (S11)

**API en Render**

1. render.com > New > **Blueprint** > elegir este repositorio (usa `render.yaml`).
2. Esperar el deploy y abrir `https://<tu-servicio>.onrender.com/docs`.
3. Variable `CORS_ORIGINS`: `*` (necesario para la APK, cuyo origen es `https://localhost`). Si se
   restringe, debe incluir la URL de Vercel y `https://localhost`.
4. Variables `STAFF_EMAIL` y `STAFF_PASSWORD`: cuenta del local para editar el menú (Environment > Add).

**App web en Vercel** (ver `cliente-app/README.md`): Root Directory `cliente-app` y variable
`VITE_API_URL` con la URL de Render.

Nota: en el plan gratuito SQLite se reinicia con cada deploy; el menú se recarga solo, los usuarios y pedidos no.

## Conceptos de FastAPI para estudiar (aparecen en el código)

1. `app = FastAPI(...)` – la aplicación. `app.main:app` = archivo `app/main.py`, variable `app`.
2. Decoradores (`@app.get`, `@app.post`…) – unen URL + verbo HTTP con una función.
3. Parámetros de ruta (`/products/{product_id}`) – con tipo `int`, FastAPI valida solo (422 si no es número).
4. Parámetros de consulta con `Query(...)` – lo que va después de `?`.
5. Cuerpo JSON validado con un modelo Pydantic (`data: ProductCreate`) – si falla, 422 automático.
6. `response_model` + `from_attributes=True` – convierte el objeto SQLAlchemy en JSON.
7. `status_code` – 201 crear, 204 eliminar.
8. `HTTPException` – errores propios (400, 404, 409).
9. `Depends(get_db)` – inyección de dependencias: cada petición recibe su sesión y la cierra al terminar.
10. Sesión SQLAlchemy: `db.add` → `db.commit` → `db.refresh`; `db.get`, `select(...)`, `db.delete`.
11. `app.dependency_overrides` – en las pruebas se cambia la BD real por una en memoria.

## Próximos pasos de aprendizaje

- Mover rutas a `app/routers/products.py` con `APIRouter`.
- Tabla `locales` y relaciones (`relationship`).
- Roles: el personal del local (`is_staff`) administra el menú y avanza los pedidos desde su panel; falta un rol de repartidor (hoy el local marca "En camino" y "Entregado").
- Migraciones con Alembic y PostgreSQL.
