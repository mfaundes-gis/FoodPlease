
# API REST (CRUD) del menu de un local para FoodPlease.

from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Category, Product
from app.schemas import (
    CategoryCreate,
    CategoryOut,
    ProductAvailability,
    ProductCreate,
    ProductOut,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FoodPlease API",
    description="API para gestionar el menu de un local (CRUD de productos).",
    version="0.2.0",
)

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
def create_category(data: CategoryCreate, db: Session = Depends(get_db)):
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
def create_product(data: ProductCreate, db: Session = Depends(get_db)):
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
def update_product(product_id: int, data: ProductCreate, db: Session = Depends(get_db)):
    product = get_product_or_404(product_id, db)
    check_category_exists(data.category_id, db)
    for field, value in data.model_dump().items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


# UPDATE (parcial)
@app.patch("/products/{product_id}/availability", response_model=ProductOut, tags=["productos"])
def change_availability(product_id: int, data: ProductAvailability, db: Session = Depends(get_db)):
    product = get_product_or_404(product_id, db)
    product.available = data.available
    db.commit()
    db.refresh(product)
    return product


# DELETE
@app.delete("/products/{product_id}", status_code=204, tags=["productos"])
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = get_product_or_404(product_id, db)
    db.delete(product)
    db.commit()
    return None
