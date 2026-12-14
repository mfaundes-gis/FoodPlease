"""
Pruebas automaticas del CRUD (opcional).
Usan una base SQLite EN MEMORIA, asi no ensucian foodplease.db.
El truco es app.dependency_overrides: reemplazamos get_db por otra funcion.

Instalar:  pip install pytest
Ejecutar (desde la carpeta FoodPlease):  python -m pytest -v
"""
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSession = sessionmaker(bind=test_engine, autoflush=False)
Base.metadata.create_all(bind=test_engine)


def get_test_db():
    with TestSession() as db:
        yield db


app.dependency_overrides[get_db] = get_test_db
client = TestClient(app)


def personal():
    """Cabecera de una cuenta del local (is_staff). No hay endpoint para crearla:
    en produccion se crea al iniciar con STAFF_EMAIL y STAFF_PASSWORD."""
    from app.models import User
    from app.security import hash_password, new_token
    with TestSession() as db:
        user = User(name="Local", email=f"local-{new_token()[:8]}@correo.cl",
                    password_hash=hash_password("secreto123"), token=new_token(), is_staff=True)
        db.add(user)
        db.commit()
        return {"Authorization": f"Bearer {user.token}"}


def registrar_cliente(email):
    r = client.post("/auth/register", json={"name": "Cliente", "email": email, "password": "secreto123"})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_crud_completo():
    staff = personal()
    cat = client.post("/categories", json={"name": "principal"}, headers=staff)
    assert cat.status_code == 201
    cat_id = cat.json()["id"]

    producto = {"name": "Completo italiano", "price": 3500, "category_id": cat_id}

    # CREATE
    r = client.post("/products", json=producto, headers=staff)
    assert r.status_code == 201
    pid = r.json()["id"]
    assert r.json()["available"] is True

    # READ
    assert client.get(f"/products/{pid}").json()["name"] == "Completo italiano"
    assert len(client.get("/products", params={"q": "complet"}).json()) == 1

    # UPDATE (PUT)
    r = client.put(f"/products/{pid}", json={**producto, "price": 3900}, headers=staff)
    assert r.status_code == 200 and r.json()["price"] == 3900

    # UPDATE parcial: agotado -> no aparece en la vista del cliente
    r = client.patch(f"/products/{pid}/availability", json={"available": False}, headers=staff)
    assert r.json()["available"] is False
    assert client.get("/products", params={"only_available": True}).json() == []

    # DELETE
    assert client.delete(f"/products/{pid}", headers=staff).status_code == 204
    assert client.get(f"/products/{pid}").status_code == 404


def test_validaciones():
    staff = personal()
    assert client.post("/products", json={"name": "X", "price": 0, "category_id": 1}, headers=staff).status_code == 422
    assert client.post("/products", json={"name": "X", "price": 100, "category_id": 999}, headers=staff).status_code == 400
    assert client.get("/products/abc").status_code == 422
    assert client.delete("/products/9999", headers=staff).status_code == 404
    client.post("/categories", json={"name": "bebida"}, headers=staff)
    assert client.post("/categories", json={"name": "bebida"}, headers=staff).status_code == 409


# Regression: CSO bd834b07 — crear/editar/borrar el menu no pedia sesion en la API publica
# Found by /cso on 2026-12-14
def test_solo_el_personal_del_local_modifica_el_menu():
    cat_id = client.post("/categories", json={"name": "staff-cat"}, headers=personal()).json()["id"]
    pid = client.post("/products", json={"name": "Pan", "price": 900, "category_id": cat_id}, headers=personal()).json()["id"]
    cambios = [
        ("post", "/categories", {"name": "intrusa"}),
        ("post", "/products", {"name": "Intruso", "price": 1, "category_id": cat_id}),
        ("put", f"/products/{pid}", {"name": "Hackeado", "price": 1, "category_id": cat_id}),
        ("patch", f"/products/{pid}/availability", {"available": False}),
        ("delete", f"/products/{pid}", None),
    ]
    cliente = registrar_cliente("cliente-menu@correo.cl")
    for metodo, url, cuerpo in cambios:
        kwargs = {"json": cuerpo} if cuerpo is not None else {}
        # sin sesion -> 401; cliente sin rol de personal -> 403
        assert getattr(client, metodo)(url, **kwargs).status_code == 401, (metodo, url)
        assert getattr(client, metodo)(url, headers=cliente, **kwargs).status_code == 403, (metodo, url)
    # el producto no cambio y la lectura sigue siendo publica
    producto = client.get(f"/products/{pid}").json()
    assert producto["name"] == "Pan" and producto["price"] == 900 and producto["available"] is True


def test_cuenta_del_local_se_crea_desde_variables_de_entorno(monkeypatch):
    from app.main import ensure_staff_account

    # alguien registro primero el correo del local como cliente
    client.post("/auth/register", json={"name": "Impostor", "email": "local@foodplease.cl", "password": "clave-del-impostor"})
    monkeypatch.setenv("STAFF_EMAIL", "Local@FoodPlease.cl")
    monkeypatch.setenv("STAFF_PASSWORD", "clave-del-local")
    with TestSession() as db:
        ensure_staff_account(db)

    # la clave del impostor deja de servir y la del local entra con permisos de personal
    assert client.post("/auth/login", json={"email": "local@foodplease.cl", "password": "clave-del-impostor"}).status_code == 401
    r = client.post("/auth/login", json={"email": "local@foodplease.cl", "password": "clave-del-local"})
    assert r.status_code == 200
    staff = {"Authorization": f"Bearer {r.json()['token']}"}
    assert client.post("/categories", json={"name": "desde-env"}, headers=staff).status_code == 201
