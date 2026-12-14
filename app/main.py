
# API REST (CRUD) del menu de un local para FoodPlease.

import os
import secrets
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import inspect, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine, get_db
from app.models import Category, Order, OrderItem, Product, User
from app.schemas import (
    AuthOut,
    CategoryCreate,
    CategoryOut,
    LocalOrderOut,
    OrderCreate,
    OrderOut,
    OrderRating,
    OrderStatusUpdate,
    ProductAvailability,
    ProductCreate,
    ProductOut,
    UserLogin,
    UserOut,
    UserRegister,
)
from app.security import hash_password, new_token, verify_password
from app.seed import seed_menu

Base.metadata.create_all(bind=engine)


def add_missing_columns() -> None:
    """create_all no agrega columnas nuevas a tablas que ya existen (por ejemplo,
    una foodplease.db creada antes de S11). Agrega is_staff si falta."""
    columns = {c["name"] for c in inspect(engine).get_columns("users")}
    if "is_staff" not in columns:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_staff BOOLEAN NOT NULL DEFAULT 0"))


add_missing_columns()

DELIVERY_FEE = 1290  # envio fijo (CLP)
SERVICE_FEE = 410    # tarifa de servicio fija (CLP)
# Orden en que avanza un pedido (igual que el stepper de la app)
STATUS_FLOW = ["received", "preparing", "ready", "on_the_way", "delivered"]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Se ejecuta al iniciar: carga el menu de ejemplo y la cuenta del local."""
    with SessionLocal() as db:
        seed_menu(db)
        ensure_staff_account(db)
    yield


def ensure_staff_account(db: Session) -> None:
    """Crea (o actualiza) la cuenta del personal del local desde variables de entorno.
    Si STAFF_EMAIL o STAFF_PASSWORD no estan definidas, nadie puede modificar el menu
    por la API (el menu de ejemplo sigue cargandose con seed.py)."""
    email = os.getenv("STAFF_EMAIL", "").strip().lower()
    password = os.getenv("STAFF_PASSWORD", "")
    if not email or not password:
        return
    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        user = User(name="Local", email=email)
        db.add(user)
    # La clave siempre se toma de la variable de entorno: si alguien registro antes
    # ese correo como cliente, pierde el acceso y la cuenta queda en manos del local.
    user.password_hash = hash_password(password)
    user.token = new_token()
    user.is_staff = True
    db.commit()


app = FastAPI(
    title="FoodPlease API",
    description="API de FoodPlease: menu (CRUD), usuarios y pedidos.",
    version="0.3.0",
    lifespan=lifespan,
)

# CORS: permite que la app web (otro dominio) llame a la API desde el navegador.
# En produccion se limita con CORS_ORIGINS="https://mi-app.vercel.app"
origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """Dependencia: obtiene al usuario desde el token. Si no es valido -> 401."""
    if credentials is None:
        raise HTTPException(status_code=401, detail="Debes iniciar sesion")
    user = db.scalar(select(User).where(User.token == credentials.credentials))
    if user is None:
        raise HTTPException(status_code=401, detail="Sesion invalida")
    return user

def require_staff(user: User = Depends(get_current_user)) -> User:
    """Dependencia: solo el personal del local administra el menu y los pedidos. Cliente -> 403."""
    if not user.is_staff:
        raise HTTPException(status_code=403, detail="Solo el personal del local puede hacer esto")
    return user


def get_product_or_404(product_id: int, db: Session) -> Product:
    """Busca un producto por id; si no existe responde 404."""
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return product


def check_category_exists(category_id: int, db: Session) -> None:
    """Un producto solo puede pertenecer a una categoria que exista."""
    if db.get(Category, category_id) is None:
        raise HTTPException(status_code=400, detail="La categoria indicada no existe")



# Sistema
@app.get("/", tags=["sistema"])
def inicio():
    return {"mensaje": "FoodPlease esta funcionando"}


# Categorias
@app.post("/categories", response_model=CategoryOut, status_code=201, tags=["categorias"])
def create_category(data: CategoryCreate, db: Session = Depends(get_db), staff: User = Depends(require_staff)):
    existing = db.scalar(select(Category).where(Category.name == data.name))
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe una categoria con ese nombre")
    category = Category(name=data.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@app.get("/categories", response_model=List[CategoryOut], tags=["categorias"])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name)).all()


# Productos: CRUD completo
# CREATE
@app.post("/products", response_model=ProductOut, status_code=201, tags=["productos"])
def create_product(data: ProductCreate, db: Session = Depends(get_db), staff: User = Depends(require_staff)):
    check_category_exists(data.category_id, db)
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)  # recarga el objeto para obtener el id generado
    return product


# READ (lista con filtros)
@app.get("/products", response_model=List[ProductOut], tags=["productos"])
def list_products(
    q: Optional[str] = Query(None, description="Buscar por nombre (contiene)"),
    category_id: Optional[int] = Query(None, description="Filtrar por categoria"),
    only_available: bool = Query(False, description="True = ocultar agotados (vista del cliente)"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = select(Product)
    if q:
        query = query.where(Product.name.ilike(f"%{q}%"))
    if category_id is not None:
        query = query.where(Product.category_id == category_id)
    if only_available:
        query = query.where(Product.available == True)  # noqa: E712
    query = query.order_by(Product.name).offset(skip).limit(limit)
    return db.scalars(query).all()


# READ (uno)
@app.get("/products/{product_id}", response_model=ProductOut, tags=["productos"])
def get_product(product_id: int, db: Session = Depends(get_db)):
    return get_product_or_404(product_id, db)


# UPDATE (reemplazo completo)
@app.put("/products/{product_id}", response_model=ProductOut, tags=["productos"])
def update_product(product_id: int, data: ProductCreate, db: Session = Depends(get_db), staff: User = Depends(require_staff)):
    product = get_product_or_404(product_id, db)
    check_category_exists(data.category_id, db)
    for field, value in data.model_dump().items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


# UPDATE (parcial)
@app.patch("/products/{product_id}/availability", response_model=ProductOut, tags=["productos"])
def change_availability(product_id: int, data: ProductAvailability, db: Session = Depends(get_db), staff: User = Depends(require_staff)):
    product = get_product_or_404(product_id, db)
    product.available = data.available
    db.commit()
    db.refresh(product)
    return product


# DELETE
@app.delete("/products/{product_id}", status_code=204, tags=["productos"])
def delete_product(product_id: int, db: Session = Depends(get_db), staff: User = Depends(require_staff)):
    product = get_product_or_404(product_id, db)
    db.delete(product)
    db.commit()
    return None


# ------------------------------ Usuarios ------------------------------
@app.post("/auth/register", response_model=AuthOut, status_code=201, tags=["usuarios"])
def register(data: UserRegister, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo")
    user = User(name=data.name, email=email, phone=data.phone,
                password_hash=hash_password(data.password), token=new_token())
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        # Otra peticion creo la misma cuenta entre la comprobacion y el guardado
        # (por ejemplo, doble clic en "Crear cuenta"): la base lo impide con UNIQUE.
        db.rollback()
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo")
    db.refresh(user)
    return AuthOut(token=user.token, user=user)


@app.post("/auth/login", response_model=AuthOut, tags=["usuarios"])
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Correo o contrasena incorrectos")
    user.token = new_token()  # cada login crea una sesion nueva
    db.commit()
    return AuthOut(token=user.token, user=user)


@app.get("/auth/me", response_model=UserOut, tags=["usuarios"])
def me(user: User = Depends(get_current_user)):
    return user


# ------------------------------- Pedidos -------------------------------
def get_order_or_404(order_id: int, db: Session) -> Order:
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return order


def get_own_order(order_id: int, user: User, db: Session) -> Order:
    """El cliente solo puede ver sus propios pedidos."""
    order = get_order_or_404(order_id, db)
    if order.user_id != user.id:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return order


@app.post("/orders", response_model=OrderOut, status_code=201, tags=["pedidos"])
def create_order(data: OrderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = []
    subtotal = 0
    for line in data.items:
        product = db.get(Product, line.product_id)
        if product is None:
            raise HTTPException(status_code=400, detail=f"El producto {line.product_id} no existe")
        if not product.available:
            # Regla de S3: el cliente no puede pedir productos agotados
            raise HTTPException(status_code=400, detail=f"{product.name} esta agotado")
        subtotal += product.price * line.quantity
        items.append(OrderItem(product_id=product.id, name=product.name,
                               unit_price=product.price, quantity=line.quantity))
    order = Order(
        user_id=user.id, address=data.address, note=data.note,
        subtotal=subtotal, delivery_fee=DELIVERY_FEE, service_fee=SERVICE_FEE,
        total=subtotal + DELIVERY_FEE + SERVICE_FEE,
        delivery_code=f"{secrets.randbelow(10000):04d}",
        items=items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@app.get("/orders", response_model=List[OrderOut], tags=["pedidos"])
def list_my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = select(Order).where(Order.user_id == user.id).order_by(Order.id.desc())
    return db.scalars(query).all()


@app.get("/orders/{order_id}", response_model=OrderOut, tags=["pedidos"])
def get_order(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_own_order(order_id, user, db)


@app.get("/local/orders", response_model=List[LocalOrderOut], tags=["panel del local"])
def list_local_orders(
    status: Optional[str] = Query(None, description="Filtra por estado (received, preparing, ...)"),
    staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
):
    """Panel del local: pedidos de todos los clientes, del mas reciente al mas antiguo."""
    query = select(Order).order_by(Order.id.desc())
    if status:
        query = query.where(Order.status == status)
    return db.scalars(query).all()


@app.patch("/orders/{order_id}/status", response_model=OrderOut, tags=["pedidos"])
def change_order_status(order_id: int, data: OrderStatusUpdate, staff: User = Depends(require_staff), db: Session = Depends(get_db)):
    """Solo el personal del local avanza pedidos, desde su panel.
    Los pasos "En camino" y "Entregado" los marca el local mientras no exista la app del repartidor."""
    order = get_order_or_404(order_id, db)
    if data.status not in STATUS_FLOW:
        raise HTTPException(status_code=422, detail=f"Estado invalido. Opciones: {STATUS_FLOW}")
    # Solo se permite avanzar al estado siguiente, sin saltos ni retrocesos
    if STATUS_FLOW.index(data.status) != STATUS_FLOW.index(order.status) + 1:
        raise HTTPException(status_code=400, detail="El pedido solo puede avanzar al estado siguiente")
    order.status = data.status
    db.commit()
    db.refresh(order)
    return order


@app.post("/orders/{order_id}/rating", response_model=OrderOut, tags=["pedidos"])
def rate_order(order_id: int, data: OrderRating, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = get_own_order(order_id, user, db)
    if order.status != "delivered":
        raise HTTPException(status_code=400, detail="Solo se pueden evaluar pedidos entregados")
    order.rating = data.rating
    order.rating_comment = data.comment
    db.commit()
    db.refresh(order)
    return order
