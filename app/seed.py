"""
seed.py
-------
Carga el menu de ejemplo la primera vez que arranca la API con la base vacia.
Sirve para que el despliegue en la nube (donde SQLite parte limpia) muestre productos.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Category, Product

MENU = {
    "Principal": [
        ("Completo italiano", "Vienesa, palta, tomate y mayonesa", 3500, True),
        ("Empanada de pino", "Horneada", 2800, True),
        ("Churrasco italiano", "Carne, palta, tomate y mayonesa", 5200, True),
    ],
    "Bebida": [
        ("Bebida 350 ml", "Elige tu sabor favorito", 1500, True),
        ("Jugo natural 400 ml", "Fruta natural de temporada", 1800, True),
    ],
    "Postre": [
        ("Mote con huesillo", "Clasico de verano", 2000, False),  # agotado: el cliente no lo ve
    ],
}


def seed_menu(db: Session) -> None:
    if db.scalar(select(Category).limit(1)) is not None:
        return  # ya hay datos, no se toca nada
    for category_name, products in MENU.items():
        category = Category(name=category_name)
        db.add(category)
        db.flush()  # asigna el id sin cerrar la transaccion
        for name, description, price, available in products:
            db.add(Product(name=name, description=description, price=price,
                           available=available, category_id=category.id))
    db.commit()
