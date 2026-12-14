from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False, unique=True)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String(150), nullable=False)
    description = Column(String(500), nullable=False, default="")
    price = Column(Integer, nullable=False)
    available = Column(Boolean, nullable=False, default=True)

    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)


class User(Base):
    """Cliente de la app. La clave se guarda como hash, nunca en texto plano."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False, unique=True)
    phone = Column(String(30), nullable=False, default="")
    password_hash = Column(String(200), nullable=False)
    token = Column(String(64), unique=True)  # token de sesion simple
    # Personal del local: puede modificar el menu. No se obtiene al registrarse;
    # la cuenta se crea al iniciar la API con STAFF_EMAIL y STAFF_PASSWORD.
    is_staff = Column(Boolean, nullable=False, default=False)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(20), nullable=False, default="received")
    address = Column(String(200), nullable=False)
    note = Column(String(300), nullable=False, default="")
    subtotal = Column(Integer, nullable=False)
    delivery_fee = Column(Integer, nullable=False)
    service_fee = Column(Integer, nullable=False)
    total = Column(Integer, nullable=False)
    delivery_code = Column(String(4), nullable=False)
    rating = Column(Integer)  # 1 a 5, se llena al evaluar
    rating_comment = Column(String(500), nullable=False, default="")
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))  # hora UTC

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    customer = relationship("User")

    @property
    def customer_name(self) -> str:
        """Nombre de quien hizo el pedido (lo usa el panel del local)."""
        return self.customer.name if self.customer else ""


class OrderItem(Base):
    """Linea del pedido. Guarda nombre y precio al momento de comprar."""
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    name = Column(String(150), nullable=False)
    unit_price = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)

    order = relationship("Order", back_populates="items")
