"""
schemas.py
----------
Modelos de Pydantic: describen la forma de los datos que ENTRAN y SALEN de la API.
No confundir con models.py (SQLAlchemy), que describe las TABLAS de la base de datos.
"""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


# ----------------------------- Categorias -----------------------------
class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100, examples=["principal"])


class CategoryOut(CategoryCreate):
    # from_attributes permite crear este esquema directamente desde un objeto SQLAlchemy
    model_config = ConfigDict(from_attributes=True)
    id: int


# ------------------------------ Productos ------------------------------
class ProductBase(BaseModel):
    """Campos comunes de un producto del menu."""
    name: str = Field(min_length=1, max_length=150, examples=["Completo italiano"])
    description: str = Field(default="", max_length=500, examples=["Vienesa, palta, tomate y mayo"])
    price: int = Field(gt=0, description="Precio en pesos chilenos (CLP)", examples=[3500])
    available: bool = Field(default=True, description="False = producto agotado")
    category_id: int = Field(gt=0, examples=[1])


class ProductCreate(ProductBase):
    """Lo que se envia para crear (POST) o reemplazar (PUT) un producto."""
    pass


class ProductOut(ProductBase):
    """Lo que responde la API: los mismos campos + el id."""
    model_config = ConfigDict(from_attributes=True)
    id: int


class ProductAvailability(BaseModel):
    """Cuerpo del PATCH para marcar un producto como disponible o agotado."""
    available: bool


# ------------------------------ Usuarios ------------------------------
class UserRegister(BaseModel):
    name: str = Field(min_length=1, max_length=150, examples=["Camila Soto"])
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", examples=["camila@correo.cl"])
    phone: str = Field(default="", max_length=30)
    password: str = Field(min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    phone: str
    is_staff: bool = False  # True = cuenta del personal del local (la app abre el panel)


class AuthOut(BaseModel):
    """Respuesta de registro/login: el token se envia en la cabecera Authorization."""
    token: str
    user: UserOut


# ------------------------------- Pedidos -------------------------------
class OrderItemIn(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(ge=1, le=20)


class OrderCreate(BaseModel):
    # str_strip_whitespace: "   " queda vacio y no pasa min_length (direccion en blanco = 422)
    model_config = ConfigDict(str_strip_whitespace=True)
    items: List[OrderItemIn] = Field(min_length=1)
    address: str = Field(min_length=1, max_length=200, examples=["Av. Providencia 1234"])
    note: str = Field(default="", max_length=300)


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    product_id: int
    name: str
    unit_price: int
    quantity: int


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str
    address: str
    note: str
    subtotal: int
    delivery_fee: int
    service_fee: int
    total: int
    delivery_code: str
    rating: Optional[int] = None
    created_at: datetime
    items: List[OrderItemOut]


class LocalOrderOut(OrderOut):
    """Pedido visto desde el panel del local: incluye el nombre del cliente."""
    customer_name: str


class OrderStatusUpdate(BaseModel):
    status: str = Field(examples=["preparing"])


class OrderRating(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=500)
