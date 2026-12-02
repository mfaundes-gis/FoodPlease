import { useState, type ReactNode } from "react";

type Screen = "orders" | "menu" | "product";
type IconName =
  | "bell"
  | "chevron"
  | "clock"
  | "edit"
  | "menu"
  | "more"
  | "orders"
  | "plus"
  | "printer"
  | "search"
  | "trash"
  | "x";

const iconPaths: Record<IconName, ReactNode> = {
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" />
      <path d="M10 21h4" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>
  ),
  menu: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  orders: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 2v4M15 2v4M8.5 10h7M8.5 14h7M8.5 18H13" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  printer: (
    <>
      <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v7H6z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" />
    </>
  ),
  x: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Logo() {
  return (
    <div className="brand">
      <span>FP</span>
      <div>
        <strong>FoodPlease</strong>
        <small>LOCAL</small>
      </div>
    </div>
  );
}

function Sidebar({
  screen,
  onNavigate,
}: {
  screen: Screen;
  onNavigate: (screen: Screen) => void;
}) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav aria-label="Navegación principal">
        <button
          className={screen === "orders" ? "active" : ""}
          onClick={() => onNavigate("orders")}
        >
          <Icon name="orders" />
          <span>Pedidos</span>
          <b>8</b>
        </button>
        <button
          className={screen !== "orders" ? "active" : ""}
          onClick={() => onNavigate("menu")}
        >
          <Icon name="menu" />
          <span>Menú</span>
        </button>
      </nav>
      <div className="restaurant-profile">
        <span>LT</span>
        <div>
          <strong>La Terraza</strong>
          <small>Providencia</small>
        </div>
        <Icon name="more" size={18} />
      </div>
    </aside>
  );
}

function Header({ section }: { section: "orders" | "menu" }) {
  return (
    <header className="topbar">
      <div className="mobile-logo">
        <Logo />
      </div>
      <div className="open-status">
        <i />
        <span>Local abierto</span>
      </div>
      <div className="topbar-actions">
        <button className="notification" aria-label="Notificaciones">
          <Icon name="bell" size={19} />
          <i />
        </button>
        <div className="avatar">CM</div>
        <div className="user-copy">
          <strong>Camila Muñoz</strong>
          <small>Administradora</small>
        </div>
        <Icon name="chevron" size={16} />
      </div>
      <span className="mobile-section">{section === "orders" ? "Pedidos" : "Menú"}</span>
    </header>
  );
}

type Order = {
  id: string;
  time: string;
  customer: string;
  items: string[];
  price: string;
  new?: boolean;
};

const orderColumns: { title: string; count: number; tone: string; orders: Order[] }[] = [
  {
    title: "Recibido",
    count: 3,
    tone: "received",
    orders: [
      {
        id: "#1048",
        time: "Hace 1 min",
        customer: "Martina R.",
        items: ["2× Completo italiano", "1× Bebida 350 ml"],
        price: "$8.500",
        new: true,
      },
      {
        id: "#1047",
        time: "Hace 4 min",
        customer: "Joaquín P.",
        items: ["1× Empanada de pino", "2× Mote con huesillo"],
        price: "$6.800",
      },
      {
        id: "#1046",
        time: "Hace 7 min",
        customer: "Sofía A.",
        items: ["3× Completo italiano"],
        price: "$10.500",
      },
    ],
  },
  {
    title: "En preparación",
    count: 3,
    tone: "preparing",
    orders: [
      {
        id: "#1045",
        time: "12 min",
        customer: "Diego M.",
        items: ["2× Empanada de pino", "1× Bebida 350 ml"],
        price: "$7.100",
      },
      {
        id: "#1044",
        time: "16 min",
        customer: "Fernanda S.",
        items: ["1× Completo italiano", "1× Mote con huesillo"],
        price: "$5.500",
      },
      {
        id: "#1043",
        time: "21 min",
        customer: "Tomás V.",
        items: ["2× Completo italiano", "2× Bebida 350 ml"],
        price: "$10.000",
      },
    ],
  },
  {
    title: "Listo",
    count: 2,
    tone: "ready",
    orders: [
      {
        id: "#1042",
        time: "Listo hace 2 min",
        customer: "Antonia C.",
        items: ["2× Empanada de pino", "1× Mote con huesillo"],
        price: "$7.600",
      },
      {
        id: "#1041",
        time: "Listo hace 5 min",
        customer: "Nicolás F.",
        items: ["1× Completo italiano", "1× Bebida 350 ml"],
        price: "$5.000",
      },
    ],
  },
];

function OrderCard({ order, stage }: { order: Order; stage: string }) {
  return (
    <article className={`order-card ${order.new ? "new-order" : ""}`}>
      {order.new && (
        <div className="new-badge">
          <Icon name="bell" size={13} />
          Nuevo pedido
        </div>
      )}
      <div className="order-heading">
        <div>
          <strong>{order.id}</strong>
          <span>{order.customer}</span>
        </div>
        <span className="order-time">
          <Icon name="clock" size={14} />
          {order.time}
        </span>
      </div>
      <div className="order-items">
        {order.items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="order-total">
        <span>Total</span>
        <strong>{order.price}</strong>
      </div>
      <div className="card-actions">
        {stage === "received" && <button className="primary-action">Aceptar</button>}
        {stage === "preparing" && (
          <button className="primary-action">Marcar como listo</button>
        )}
        <button className="print-action" aria-label="Imprimir comanda">
          <Icon name="printer" size={17} />
          <span>Imprimir comanda</span>
        </button>
      </div>
    </article>
  );
}

function OrdersBoard() {
  return (
    <>
      <Header section="orders" />
      <main className="page orders-page">
        <div className="page-title">
          <div>
            <p>Jueves, 12 de junio</p>
            <h1>Pedidos</h1>
          </div>
          <div className="summary">
            <span>8 pedidos activos</span>
            <i />
            <span>Tiempo promedio <b>14 min</b></span>
          </div>
        </div>
        <div className="board">
          {orderColumns.map((column) => (
            <section className="order-column" key={column.title}>
              <div className={`column-title ${column.tone}`}>
                <span />
                <h2>{column.title}</h2>
                <b>{column.count}</b>
              </div>
              <div className="order-stack">
                {column.orders.map((order) => (
                  <OrderCard key={order.id} order={order} stage={column.tone} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

const products = [
  { name: "Completo italiano", category: "Principal", price: "$3.500", available: true },
  { name: "Empanada de pino", category: "Principal", price: "$2.800", available: true },
  { name: "Bebida 350 ml", category: "Bebida", price: "$1.500", available: true },
  { name: "Mote con huesillo", category: "Postre", price: "$2.000", available: false },
];

function Toggle({ on }: { on: boolean }) {
  return (
    <button
      className={`toggle ${on ? "on" : ""}`}
      aria-label={on ? "Disponible" : "Agotado"}
      aria-pressed={on}
    >
      <span />
    </button>
  );
}

function MenuPage({ onNew }: { onNew: () => void }) {
  return (
    <>
      <Header section="menu" />
      <main className="page menu-page">
        <div className="menu-heading">
          <div>
            <p>Administra tu carta</p>
            <h1>Menú</h1>
          </div>
          <button className="new-product" onClick={onNew}>
            <Icon name="plus" size={18} />
            Nuevo producto
          </button>
        </div>
        <section className="menu-card">
          <div className="menu-tools">
            <label>
              <Icon name="search" size={18} />
              <input type="search" placeholder="Buscar productos..." />
            </label>
            <span>4 productos</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Disponible</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr key={product.name}>
                    <td>
                      <div className={`product-thumb thumb-${index + 1}`}>
                        <span>{product.name.charAt(0)}</span>
                      </div>
                      <strong>{product.name}</strong>
                    </td>
                    <td>
                      <span className={`category category-${product.category.toLowerCase()}`}>
                        {product.category}
                      </span>
                    </td>
                    <td><strong>{product.price}</strong></td>
                    <td>
                      <div className="availability-cell">
                        <Toggle on={product.available} />
                        <span className={product.available ? "" : "sold-out"}>
                          {product.available ? "Disponible" : "Agotado"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button onClick={onNew} aria-label={`Editar ${product.name}`}>
                          <Icon name="edit" size={17} />
                        </button>
                        <button className="delete" aria-label={`Eliminar ${product.name}`}>
                          <Icon name="trash" size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}

function ProductPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="panel-layer" role="dialog" aria-modal="true" aria-labelledby="product-title">
      <button className="panel-backdrop" onClick={onClose} aria-label="Cerrar panel" />
      <aside className="product-panel">
        <header>
          <div>
            <p>Menú</p>
            <h2 id="product-title">Nuevo producto</h2>
          </div>
          <button className="close-panel" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" size={20} />
          </button>
        </header>
        <form onSubmit={(event) => { event.preventDefault(); onClose(); }}>
          <div className="form-field">
            <label htmlFor="product-name">Nombre</label>
            <input id="product-name" placeholder="Ej. Completo italiano" />
          </div>
          <div className="form-field">
            <label htmlFor="product-description">Descripción</label>
            <textarea
              id="product-description"
              placeholder="Describe los ingredientes y detalles del producto"
              rows={4}
            />
          </div>
          <div className="form-field">
            <label htmlFor="product-price">Precio (CLP)</label>
            <div className="price-input">
              <span>$</span>
              <input id="product-price" inputMode="numeric" placeholder="0" />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="product-category">Categoría</label>
            <select id="product-category" defaultValue="principal">
              <option value="principal">Principal</option>
              <option value="bebida">Bebida</option>
              <option value="postre">Postre</option>
            </select>
          </div>
          <div className="form-toggle">
            <div>
              <label htmlFor="available-toggle">Disponible</label>
              <p>Visible para clientes y disponible para pedir</p>
            </div>
            <button id="available-toggle" type="button" className="toggle on" aria-pressed="true">
              <span />
            </button>
          </div>
          <div className="panel-actions">
            <button type="button" className="cancel-button" onClick={onClose}>Cancelar</button>
            <button type="submit" className="save-button">Guardar</button>
          </div>
        </form>
      </aside>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("orders");
  const navigate = (next: Screen) => setScreen(next);

  return (
    <div className="dashboard">
      <Sidebar screen={screen} onNavigate={navigate} />
      <div className="workspace">
        {screen === "orders" ? (
          <OrdersBoard />
        ) : (
          <MenuPage onNew={() => navigate("product")} />
        )}
      </div>
      {screen === "product" && <ProductPanel onClose={() => navigate("menu")} />}
    </div>
  );
}
