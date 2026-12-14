"""
Pruebas del flujo completo del cliente: registro -> pedido -> seguimiento -> evaluacion.
Usan SQLite en memoria (igual que test_products.py).
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.seed import seed_menu

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestSession = sessionmaker(bind=engine, autoflush=False)
Base.metadata.create_all(bind=engine)
with TestSession() as db:
    seed_menu(db)


def get_test_db():
    with TestSession() as db:
        yield db


client = TestClient(app)


@pytest.fixture(autouse=True)
def usar_base_de_pruebas():
    # Cada archivo de pruebas usa su propia base en memoria; se restaura al terminar.
    anterior = app.dependency_overrides.get(get_db)
    app.dependency_overrides[get_db] = get_test_db
    yield
    if anterior is None:
        app.dependency_overrides.pop(get_db, None)
    else:
        app.dependency_overrides[get_db] = anterior


def registrar(email="camila@correo.cl"):
    r = client.post("/auth/register", json={"name": "Camila Soto", "email": email, "password": "secreto123"})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_menu_cliente_no_ve_agotados():
    visibles = client.get("/products", params={"only_available": True}).json()
    nombres = [p["name"] for p in visibles]
    assert "Completo italiano" in nombres and "Mote con huesillo" not in nombres


def test_auth():
    headers = registrar("auth@correo.cl")
    assert client.get("/auth/me", headers=headers).json()["email"] == "auth@correo.cl"
    assert client.post("/auth/register", json={"name": "X", "email": "auth@correo.cl", "password": "secreto123"}).status_code == 409
    assert client.post("/auth/login", json={"email": "auth@correo.cl", "password": "mala"}).status_code == 401
    assert client.post("/auth/login", json={"email": "auth@correo.cl", "password": "secreto123"}).status_code == 200
    assert client.get("/auth/me").status_code == 401


def test_flujo_pedido_completo():
    headers = registrar("flujo@correo.cl")
    productos = {p["name"]: p["id"] for p in client.get("/products").json()}

    # crear pedido: 1 completo ($3.500) -> total 3.500 + 1.290 + 410 = 5.200
    r = client.post("/orders", headers=headers, json={
        "items": [{"product_id": productos["Completo italiano"], "quantity": 1}],
        "address": "Av. Providencia 1234",
    })
    assert r.status_code == 201
    pedido = r.json()
    assert pedido["total"] == 5200 and pedido["status"] == "received"
    assert len(pedido["delivery_code"]) == 4

    # no se puede pedir un producto agotado
    r = client.post("/orders", headers=headers, json={
        "items": [{"product_id": productos["Mote con huesillo"], "quantity": 1}], "address": "X"})
    assert r.status_code == 400

    # otro usuario no ve este pedido
    otro = registrar("otro@correo.cl")
    assert client.get(f"/orders/{pedido['id']}", headers=otro).status_code == 404

    # no se puede evaluar antes de la entrega ni saltar estados
    assert client.post(f"/orders/{pedido['id']}/rating", headers=headers, json={"rating": 5}).status_code == 400
    assert client.patch(f"/orders/{pedido['id']}/status", headers=headers, json={"status": "delivered"}).status_code == 400

    # el pedido avanza por los 5 estados
    for estado in ["preparing", "ready", "on_the_way", "delivered"]:
        assert client.patch(f"/orders/{pedido['id']}/status", headers=headers, json={"status": estado}).json()["status"] == estado

    r = client.post(f"/orders/{pedido['id']}/rating", headers=headers, json={"rating": 5, "comment": "Rico"})
    assert r.json()["rating"] == 5
    assert len(client.get("/orders", headers=headers).json()) == 1


def test_cambiar_estado_requiere_sesion_y_ser_dueno():
    headers = registrar("estado@correo.cl")
    producto = client.get("/products", params={"only_available": True}).json()[0]["id"]
    pedido = client.post("/orders", headers=headers, json={
        "items": [{"product_id": producto, "quantity": 1}], "address": "Calle 1"}).json()
    url = f"/orders/{pedido['id']}/status"

    # sin sesion no se puede avanzar el pedido
    assert client.patch(url, json={"status": "preparing"}).status_code == 401
    # otro usuario no puede avanzar un pedido ajeno
    intruso = registrar("intruso@correo.cl")
    assert client.patch(url, headers=intruso, json={"status": "preparing"}).status_code == 404
    # el pedido sigue igual y su dueno si puede avanzarlo
    assert client.get(f"/orders/{pedido['id']}", headers=headers).json()["status"] == "received"
    assert client.patch(url, headers=headers, json={"status": "preparing"}).json()["status"] == "preparing"


# Regression: ISSUE-001 — registro concurrente con el mismo correo respondia 500 en vez de 409
# Found by /qa on 2026-12-14
# Report: .gstack/qa-reports/run-20261214T012327Z/qa-report-foodplease-2026-12-14.md
def test_registro_concurrente_mismo_correo_responde_409():
    from sqlalchemy import event
    from sqlalchemy.orm import Session

    from app.models import User

    # Simula a otra peticion que crea la misma cuenta justo despues de que este
    # registro comprobo que el correo estaba libre y antes de guardarlo.
    ya_corrio = []

    def otra_peticion_gana(session, flush_context, instances):
        if not ya_corrio and any(isinstance(o, User) and o.email == "carrera@correo.cl" for o in session.new):
            ya_corrio.append(True)
            with TestSession() as otra:
                otra.add(User(name="Otra", email="carrera@correo.cl", password_hash="x$y"))
                otra.commit()

    event.listen(Session, "before_flush", otra_peticion_gana)
    try:
        r = client.post("/auth/register", json={"name": "Camila", "email": "carrera@correo.cl", "password": "secreto123"})
    finally:
        event.remove(Session, "before_flush", otra_peticion_gana)
    assert r.status_code == 409
    # la API sigue funcionando despues del choque
    assert client.post("/auth/register", json={"name": "Otra", "email": "despues@correo.cl", "password": "secreto123"}).status_code == 201
