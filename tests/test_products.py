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


def test_crud_completo():
    cat = client.post("/categories", json={"name": "principal"})
    assert cat.status_code == 201
    cat_id = cat.json()["id"]

    producto = {"name": "Completo italiano", "price": 3500, "category_id": cat_id}

    # CREATE
    r = client.post("/products", json=producto)
    assert r.status_code == 201
    pid = r.json()["id"]
    assert r.json()["available"] is True

    # READ
    assert client.get(f"/products/{pid}").json()["name"] == "Completo italiano"
    assert len(client.get("/products", params={"q": "complet"}).json()) == 1

    # UPDATE (PUT)
    r = client.put(f"/products/{pid}", json={**producto, "price": 3900})
    assert r.status_code == 200 and r.json()["price"] == 3900

    # UPDATE parcial: agotado -> no aparece en la vista del cliente
    r = client.patch(f"/products/{pid}/availability", json={"available": False})
    assert r.json()["available"] is False
    assert client.get("/products", params={"only_available": True}).json() == []

    # DELETE
    assert client.delete(f"/products/{pid}").status_code == 204
    assert client.get(f"/products/{pid}").status_code == 404


def test_validaciones():
    assert client.post("/products", json={"name": "X", "price": 0, "category_id": 1}).status_code == 422
    assert client.post("/products", json={"name": "X", "price": 100, "category_id": 999}).status_code == 400
    assert client.get("/products/abc").status_code == 422
    assert client.delete("/products/9999").status_code == 404
    client.post("/categories", json={"name": "bebida"})
    assert client.post("/categories", json={"name": "bebida"}).status_code == 409
