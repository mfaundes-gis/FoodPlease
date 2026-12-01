"""
schemas.py
----------
Modelos de Pydantic: describen la forma de los datos que ENTRAN y SALEN de la API.
No confundir con models.py (SQLAlchemy), que describe las TABLAS de la base de datos.
"""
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
