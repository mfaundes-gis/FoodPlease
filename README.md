# FoodPlease API – CRUD del menú (APTC106 · Semana 6)

API REST con **FastAPI + SQLite (SQLAlchemy)**. Toma la estructura del ejemplo de clases
(`Unidad 2/fastapi/main.py`, CRUD de items en MongoDB) y la adapta al menú de FoodPlease.

## Estructura

```
FoodPlease/
├── app/
│   ├── database.py   # conexión a SQLite y get_db (una sesión por petición)
│   ├── models.py     # TABLAS (SQLAlchemy): categories, products
│   ├── schemas.py    # DATOS que entran/salen de la API (Pydantic)
│   └── main.py       # app y endpoints
├── tests/test_products.py   # pruebas (BD en memoria)
├── foodplease.db            # se crea sola al iniciar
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

Pruebas: `pip install pytest` y `python -m pytest -v`

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| POST / GET | `/categories` | Crear / listar categorías |
| POST | `/products` | Crear producto |
| GET | `/products` | Listar (`q`, `category_id`, `only_available`, `skip`, `limit`) |
| GET | `/products/{id}` | Obtener uno |
| PUT | `/products/{id}` | Reemplazar |
| PATCH | `/products/{id}/availability` | Marcar disponible / agotado |
| DELETE | `/products/{id}` | Eliminar |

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
- Autenticación con roles.
- Migraciones con Alembic y PostgreSQL.
