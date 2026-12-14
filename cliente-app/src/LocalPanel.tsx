import { useCallback, useEffect, useState } from "react";
import { api, type LocalOrder, type Product, type User } from "./api";
import { STATUS_FLOW, STATUS_LABEL, clp, hhmm, statusIndex, toDate } from "./status";

// Texto del boton que lleva el pedido al siguiente estado.
// "En camino" y "Entregado" los marca el local mientras no exista la app del repartidor.
const NEXT_ACTION = ["Empezar a preparar", "Marcar como listo", "Entregar al repartidor", "Marcar entregado"];

/** Panel web del local: recibe los pedidos, los avanza de estado y marca productos agotados. */
export default function LocalPanel({ user, onLogout, offline }: { user: User; onLogout: () => void; offline: boolean }) {
  const [tab, setTab] = useState<"orders" | "menu">("orders");
  return (
    <div className="panel">
      <header className="panel-header">
        <div className="panel-brand"><span className="brand-mark small">FP</span><div><strong>Panel del local</strong><small>La Picada de Don Tito · {user.name}</small></div></div>
        <nav className="panel-tabs" aria-label="Secciones del panel">
          <button className={tab === "orders" ? "selected" : ""} onClick={() => setTab("orders")}>Pedidos</button>
          <button className={tab === "menu" ? "selected" : ""} onClick={() => setTab("menu")}>Menú</button>
        </nav>
        <button className="panel-logout" onClick={onLogout}>Cerrar sesión</button>
      </header>
      {offline && <div className="offline-banner" role="status">Sin conexión: los cambios se verán cuando vuelva la red.</div>}
      <main className="panel-body">{tab === "orders" ? <OrdersBoard /> : <MenuAvailability />}</main>
    </div>
  );
}

function OrdersBoard() {
  const [orders, setOrders] = useState<LocalOrder[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [showDelivered, setShowDelivered] = useState(false);

  const load = useCallback(() => {
    api.localOrders().then((o) => { setOrders(o); setError(""); }).catch((e: Error) => setError(e.message));
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000); // los pedidos nuevos aparecen solos
    return () => clearInterval(timer);
  }, [load]);

  const advance = async (order: LocalOrder) => {
    setBusyId(order.id); setError("");
    try {
      const next = STATUS_FLOW[statusIndex(order.status) + 1];
      const updated = await api.advanceOrder(order.id, next);
      setOrders((list) => (list ?? []).map((o) => (o.id === order.id ? { ...o, ...updated } : o)));
    } catch (e) { setError((e as Error).message); }
    setBusyId(null);
  };

  const active = (orders ?? []).filter((o) => o.status !== "delivered");
  const delivered = (orders ?? []).filter((o) => o.status === "delivered");
  const columns = STATUS_FLOW.slice(0, 4).map((status, i) => ({ status, label: STATUS_LABEL[i], list: active.filter((o) => o.status === status) }));

  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      {orders === null && !error && <p className="empty-state">Cargando pedidos...</p>}
      {orders !== null && (
        <div className="board">
          {columns.map((col) => (
            <section className="board-column" key={col.status} aria-label={col.label}>
              <h2>{col.label} <span>{col.list.length}</span></h2>
              {col.list.length === 0 && <p className="board-empty">Sin pedidos</p>}
              {col.list.map((o) => (
                <article className="ticket" key={o.id}>
                  <div className="ticket-top"><strong>#FP-{o.id}</strong><small>{hhmm(toDate(o.created_at))}</small></div>
                  <p className="ticket-customer">{o.customer_name}</p>
                  <ul>{o.items.map((i) => <li key={i.product_id}><b>{i.quantity}×</b> {i.name}</li>)}</ul>
                  {o.note && <p className="ticket-note">Nota: {o.note}</p>}
                  <p className="ticket-address">{o.address}</p>
                  <div className="ticket-bottom"><span>{clp(o.total)}</span>
                    <button onClick={() => advance(o)} disabled={busyId === o.id}>{busyId === o.id ? "Guardando..." : NEXT_ACTION[statusIndex(o.status)]}</button>
                  </div>
                </article>
              ))}
            </section>
          ))}
        </div>
      )}
      {delivered.length > 0 && (
        <div className="delivered">
          <button className="link-button" onClick={() => setShowDelivered(!showDelivered)}>{showDelivered ? "Ocultar" : "Ver"} entregados ({delivered.length})</button>
          {showDelivered && <ul>{delivered.map((o) => <li key={o.id}>#FP-{o.id} · {o.customer_name} · {clp(o.total)}{o.rating ? ` · ${o.rating}★` : ""}</li>)}</ul>}
        </div>
      )}
    </>
  );
}

function MenuAvailability() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  useEffect(() => { api.allProducts().then(setProducts).catch((e: Error) => setError(e.message)); }, []);

  const toggle = async (p: Product) => {
    setBusyId(p.id); setError("");
    try {
      const updated = await api.setAvailability(p.id, !p.available);
      setProducts((list) => (list ?? []).map((x) => (x.id === p.id ? updated : x)));
    } catch (e) { setError((e as Error).message); }
    setBusyId(null);
  };

  return (
    <section className="availability">
      <p className="muted">Un producto agotado deja de verse en la app de los clientes. Si alguien ya lo tenía en el carrito, se le saca y se le avisa al revisarlo o al pagar.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {products === null && !error && <p className="empty-state">Cargando menú...</p>}
      {(products ?? []).map((p) => (
        <div className={`availability-row ${p.available ? "" : "sold-out"}`} key={p.id}>
          <div><strong>{p.name}</strong><small>{clp(p.price)}</small></div>
          <span className="availability-state">{p.available ? "Disponible" : "Agotado"}</span>
          <button onClick={() => toggle(p)} disabled={busyId === p.id}>{p.available ? "Marcar agotado" : "Marcar disponible"}</button>
        </div>
      ))}
    </section>
  );
}
