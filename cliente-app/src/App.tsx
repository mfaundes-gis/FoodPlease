import { createPortal } from "react-dom";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, getToken, setToken, type Category, type Order, type Product, type User } from "./api";
import LocalPanel from "./LocalPanel";
import { STATUS_LABEL, clp, hhmm, statusIndex, toDate } from "./status";

type Screen =
  | "login"
  | "signup"
  | "home"
  | "search"
  | "menu"
  | "detail"
  | "cart"
  | "checkout"
  | "tracking"
  | "code"
  | "rating"
  | "orders"
  | "profile";

type IconName =
  | "home"
  | "search"
  | "bag"
  | "receipt"
  | "user"
  | "pin"
  | "chevron"
  | "arrow"
  | "heart"
  | "clock"
  | "star"
  | "plus"
  | "minus"
  | "card"
  | "check"
  | "location"
  | "help"
  | "logout";

const paths: Record<IconName, ReactNode> = {
  home: <><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10M9.5 20v-6h5v6"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m16.2 16.2 4.3 4.3"/></>,
  bag: <><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  arrow: <path d="m15 18-6-6 6-6"/>,
  heart: <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  star: <path d="m12 2.7 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.3l6.2-.9L12 2.7Z"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  location: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.4 2.4 0 1 1 3.3 2.2c-.8.4-1.1.9-1.1 1.8M12 17h.01"/></>,
  logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></>,
};

function Icon({ name, size = 22, fill = "none" }: { name: IconName; size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Datos auxiliares y estado compartido
// ---------------------------------------------------------------------------
const ADDRESS_KEY = "foodplease_address";
const DELIVERY_FEE = 1290; // mismos valores que la API
const SERVICE_FEE = 410;

// La API no guarda fotos: se usa un recorte de la imagen de muestra segun el producto.
const crops: Record<string, string> = {
  "Completo italiano": "20% 26%", "Empanada de pino": "76% 18%", "Churrasco italiano": "53% 75%",
  "Bebida 350 ml": "5% 70%", "Jugo natural 400 ml": "93% 72%",
};
const cropOf = (name: string) => crops[name] ?? "50% 50%";

const STATUS_TEXT = [
  "Recibimos tu pedido y lo enviamos al local.",
  "Don Tito ya está preparando tu pedido.",
  "Tu pedido está listo y esperando al repartidor.",
  "Tu pedido va en camino a tu dirección.",
  "¡Tu pedido fue entregado! Buen provecho.",
];

/** true mientras el dispositivo tenga red (eventos online/offline del navegador). */
function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

type CartLine = { product: Product; qty: number };

type AppCtx = {
  go: (screen: Screen) => void;
  user: User | null;
  authenticate: (token: string, user: User, remember?: boolean) => void;
  logout: () => void;
  products: Product[];
  categories: Category[];
  menuError: string;
  reloadMenu: () => void;
  cart: CartLine[];
  addToCart: (product: Product, qty: number) => void;
  changeQty: (productId: number, delta: number) => void;
  clearCart: () => void;
  cartNote: string;
  setCartNote: (note: string) => void;
  cartNotice: string;
  clearCartNotice: () => void;
  address: string;
  saveAddress: (address: string) => void;
  selected: Product | null;
  openProduct: (product: Product) => void;
  categoryId: number | null;
  setCategoryId: (id: number | null) => void;
  orderId: number | null;
  openOrder: (id: number, screen?: Screen) => void;
};

const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
const useApp = () => useContext(Ctx);

/** Carga un pedido y lo refresca cada 4 segundos si poll=true (seguimiento en vivo). */
function useOrder(orderId: number | null, poll = false) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    if (orderId === null) return;
    api.order(orderId).then((o) => { setOrder(o); setError(""); }).catch((e: Error) => setError(e.message));
  }, [orderId]);
  useEffect(() => {
    load();
    if (!poll) return;
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [load, poll]);
  return { order, setOrder, error, reload: load };
}

function ErrorText({ children }: { children: ReactNode }) {
  return children ? <p className="form-error" role="alert">{children}</p> : null;
}

const navItems: { label: string; icon: IconName; screen: Screen }[] = [
  { label: "Inicio", icon: "home", screen: "home" },
  { label: "Buscar", icon: "search", screen: "search" },
  { label: "Carrito", icon: "bag", screen: "cart" },
  { label: "Pedidos", icon: "receipt", screen: "orders" },
  { label: "Perfil", icon: "user", screen: "profile" },
];

function Button({ children, onClick, secondary = false, disabled = false }: { children: ReactNode; onClick?: () => void; secondary?: boolean; disabled?: boolean }) {
  return <button disabled={disabled} onClick={onClick} className={`cta ${secondary ? "cta-secondary" : ""}`}>{children}</button>;
}

function Header({ title, onBack, action }: { title: string; onBack: () => void; action?: ReactNode }) {
  return (
    <header className="page-header">
      <button className="icon-button" onClick={onBack} aria-label="Volver"><Icon name="arrow" /></button>
      <h1>{title}</h1>
      <div className="header-action">{action}</div>
    </header>
  );
}

function BottomNav({ screen }: { screen: Screen }) {
  const { go, cart } = useApp();
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const active = screen === item.screen || (item.screen === "orders" && ["tracking", "code", "rating"].includes(screen));
        return (
          <button key={item.label} className={active ? "active" : ""} onClick={() => go(item.screen)}>
            <span className="nav-icon"><Icon name={item.icon} size={21} /></span>
            <span>{item.label}</span>
            {item.screen === "cart" && count > 0 && <i>{count}</i>}
          </button>
        );
      })}
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Pantallas
// ---------------------------------------------------------------------------
function Login() {
  const { go, authenticate } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email || !password) { setError("Ingresa tu correo y contraseña."); return; }
    setBusy(true); setError("");
    try {
      const auth = await api.login(email, password);
      authenticate(auth.token, auth.user, remember);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="auth-screen">
      <div className="auth-art">
        <div className="brand-mark">FP</div>
        <div className="floating-card">
          <span>Tu antojo,</span>
          <strong>en camino.</strong>
        </div>
      </div>
      <div className="auth-panel">
        <p className="eyebrow">BIENVENIDO A</p>
        <h1>FoodPlease</h1>
        <p className="muted">Comida rica, cerca de ti y sin vueltas.</p>
        <label>Correo electrónico<input placeholder="tu@correo.cl" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Contraseña<input placeholder="Ingresa tu contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} /></label>
        <div className="login-options">
          <label className="checkbox remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> <span>Recordarme</span></label>
          <button className="forgot">¿Olvidaste tu contraseña?</button>
        </div>
        <ErrorText>{error}</ErrorText>
        <Button onClick={submit} disabled={busy}>{busy ? "Ingresando..." : "Iniciar sesión"}</Button>
        <p className="auth-switch">¿Aún no tienes cuenta? <button onClick={() => go("signup")}>Crear cuenta</button></p>
      </div>
    </div>
  );
}

function Signup() {
  const { go, authenticate } = useApp();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [accepted, setAccepted] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  const submit = async () => {
    if (!form.name || !form.email || form.password.length < 6) { setError("Completa tu nombre, correo y una contraseña de al menos 6 caracteres."); return; }
    if (!accepted) { setError("Debes aceptar los términos para continuar."); return; }
    setBusy(true); setError("");
    try {
      const auth = await api.register(form);
      authenticate(auth.token, auth.user);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="screen no-nav">
      <Header title="Crear cuenta" onBack={() => go("login")} />
      <main className="padded signup">
        <div className="mini-logo">FP</div>
        <h2>Partamos por tus datos</h2>
        <p className="muted">Así podremos mantenerte al tanto de tus pedidos.</p>
        <label>Nombre completo<input placeholder="Ej. Camila Soto" value={form.name} onChange={set("name")} /></label>
        <label>Correo electrónico<input placeholder="tu@correo.cl" type="email" value={form.email} onChange={set("email")} /></label>
        <label>Teléfono<input placeholder="+56 9 1234 5678" value={form.phone} onChange={set("phone")} /></label>
        <label>Contraseña<input placeholder="Mínimo 6 caracteres" type="password" value={form.password} onChange={set("password")} /></label>
        <label className="checkbox"><input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /> <span>Acepto los términos y la política de privacidad.</span></label>
        <ErrorText>{error}</ErrorText>
        <Button onClick={submit} disabled={busy}>{busy ? "Creando cuenta..." : "Crear mi cuenta"}</Button>
      </main>
    </div>
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

/** Hoja para escribir la direccion de entrega o tomarla del GPS del dispositivo. */
function AddressSheet({ onClose }: { onClose: () => void }) {
  const { address, saveAddress } = useApp();
  const [value, setValue] = useState(address);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const useGps = () => {
    if (!("geolocation" in navigator)) { setError("Este dispositivo no permite obtener la ubicación."); return; }
    setLocating(true); setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Sin servicio de mapas no se traduce a calle: se guardan las coordenadas y se pide la referencia.
        setValue(`Mi ubicación (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}) · `);
        setLocating(false);
      },
      () => { setError("No pudimos obtener tu ubicación. Revisa el permiso de ubicación o escríbela."); setLocating(false); },
      { timeout: 10000 },
    );
  };
  const save = () => {
    const clean = value.trim();
    if (clean.length < 5) { setError("Escribe una dirección de al menos 5 caracteres."); return; }
    saveAddress(clean);
    onClose();
  };

  // Portal al marco del telefono: asi la hoja queda por encima de la barra de navegacion.
  const host = document.querySelector(".phone") ?? document.body;
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Dirección de entrega" onClick={(e) => e.stopPropagation()}>
        <div className="handle" />
        <h2>¿Dónde te lo llevamos?</h2>
        <label>Dirección de entrega<input autoFocus placeholder="Ej. Av. Providencia 1234, depto. 502" value={value} maxLength={200} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} /></label>
        <button className="gps-button" onClick={useGps} disabled={locating}><Icon name="location" size={18} /> {locating ? "Buscando tu ubicación..." : "Usar mi ubicación actual"}</button>
        <ErrorText>{error}</ErrorText>
        <Button onClick={save}>Guardar dirección</Button>
      </div>
    </div>,
    host,
  );
}

function Home() {
  const { go, user, categories, setCategoryId, address } = useApp();
  const [chip, setChip] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const first = user?.name.split(" ")[0] ?? "";
  const pick = (id: number) => { setChip(id); setCategoryId(id); go("menu"); };
  return (
    <main className="screen-content home">
      <div className="home-top">
        <button className="address" onClick={() => setEditing(true)}>
          <span className="pin"><Icon name="pin" size={19} /></span>
          <span><small>ENTREGAR EN</small><strong>{address || "Agrega tu dirección"}</strong><em>{address ? "Toca para cambiarla" : "Escríbela o usa tu ubicación"}</em></span>
          <Icon name="chevron" size={18} />
        </button>
        <button className="avatar" onClick={() => go("profile")}>{user ? initials(user.name) : ""}</button>
      </div>
      <h1>¿Qué se te antoja<br />hoy, {first}?</h1>
      <button className="search-bar" onClick={() => go("search")}><Icon name="search" size={20} /><span>Buscar restaurantes o platos</span></button>
      <button className="promo" onClick={() => { setCategoryId(null); go("menu"); }}>
        <div><span>HOY ES UN BUEN DÍA</span><strong>20% de descuento</strong><p>En tu primer pedido</p><b>Ver oferta <span>→</span></b></div>
        <div className="promo-image" />
      </button>
      <div className="section-heading"><h2>Explora por categoría</h2></div>
      <div className="chips">
        {categories.map((c) => <button key={c.id} className={chip === c.id ? "selected" : ""} onClick={() => pick(c.id)}>{c.name}</button>)}
      </div>
      <div className="section-heading"><h2>Cerca de ti</h2><button onClick={() => { setCategoryId(null); go("menu"); }}>Ver todos</button></div>
      <button className="restaurant-card" onClick={() => { setCategoryId(null); go("menu"); }}>
        <div className="restaurant-photo"><span>Picada chilena</span></div>
        <div className="restaurant-info">
          <div><h3>La Picada de Don Tito</h3><p>Sándwiches · Comida chilena</p></div>
          <strong><Icon name="star" size={14} fill="currentColor" /> 4,8</strong>
        </div>
        <div className="restaurant-meta"><span><Icon name="clock" size={15} /> 20–30 min</span><span>Envío {clp(DELIVERY_FEE)}</span></div>
      </button>
      {editing && <AddressSheet onClose={() => setEditing(false)} />}
    </main>
  );
}

function Search() {
  const { go, openProduct } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) { setResults([]); setError(""); return; }
    const timer = setTimeout(() => {
      api.products(query.trim()).then((r) => { setResults(r); setError(""); }).catch((e: Error) => setError(e.message));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="screen-content search-page">
      <h1>Buscar</h1>
      <div className="search-bar focused"><Icon name="search" size={20} /><input autoFocus placeholder="¿Qué quieres comer?" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      {!query.trim() ? (
        <>
          <p className="eyebrow">BÚSQUEDAS POPULARES</p>
          <div className="popular">{["Completo", "Empanada", "Churrasco", "Jugo"].map((t) => <button key={t} onClick={() => setQuery(t)}>{t}</button>)}</div>
          <div className="section-heading"><h2>Un favorito cerca de ti</h2></div>
          <button className="search-result" onClick={() => go("menu")}>
            <div className="result-photo" /><div><h3>La Picada de Don Tito</h3><p>20–30 min · Envío {clp(DELIVERY_FEE)}</p><span><Icon name="star" size={13} fill="currentColor" /> 4,8</span></div><Icon name="chevron" />
          </button>
        </>
      ) : (
        <div className="product-list">
          <ErrorText>{error}</ErrorText>
          {!error && results.length === 0 && <p className="empty-state">No encontramos productos para “{query}”.</p>}
          {results.map((product) => <ProductCard key={product.id} product={product} onOpen={() => openProduct(product)} />)}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  return (
    <button className="product-card" onClick={onOpen}>
      <div className="product-copy">{product.name === "Completo italiano" && <span className="tag">Más pedido</span>}<h3>{product.name}</h3><p>{product.description}</p><strong>{clp(product.price)}</strong></div>
      <div className="product-photo" style={{ backgroundPosition: cropOf(product.name) }}><span><Icon name="plus" size={19} /></span></div>
    </button>
  );
}

function Menu() {
  const { go, products, categories, menuError, reloadMenu, categoryId, setCategoryId, openProduct } = useApp();
  const list = categoryId === null ? products : products.filter((p) => p.category_id === categoryId);
  return (
    <div className="screen menu-page">
      <div className="menu-hero">
        <button className="icon-button white" onClick={() => go("home")} aria-label="Volver"><Icon name="arrow" /></button>
        <button className="icon-button white"><Icon name="heart" /></button>
      </div>
      <div className="menu-intro">
        <div className="title-line"><h1>La Picada de Don Tito</h1><span><Icon name="star" size={14} fill="currentColor" /> 4,8</span></div>
        <p>Sándwiches · Comida chilena · $$</p>
        <div><span><Icon name="clock" size={15} /> 20–30 min</span><span>Envío {clp(DELIVERY_FEE)}</span></div>
      </div>
      <div className="sticky-categories">
        <button className={categoryId === null ? "selected" : ""} onClick={() => setCategoryId(null)}>Todo</button>
        {categories.map((c) => <button key={c.id} className={categoryId === c.id ? "selected" : ""} onClick={() => setCategoryId(c.id)}>{c.name}</button>)}
      </div>
      <div className="product-list">
        <h2>{categoryId === null ? "Los favoritos" : categories.find((c) => c.id === categoryId)?.name}</h2>
        {menuError && <><ErrorText>{menuError}</ErrorText><Button secondary onClick={reloadMenu}>Reintentar</Button></>}
        {!menuError && list.length === 0 && <p className="empty-state">No hay productos disponibles en esta categoría.</p>}
        {list.map((product) => <ProductCard key={product.id} product={product} onOpen={() => openProduct(product)} />)}
      </div>
    </div>
  );
}

function Detail() {
  const { go, selected, addToCart } = useApp();
  const [qty, setQty] = useState(1);
  if (!selected) return <div className="screen"><p className="empty-state">Producto no encontrado.</p><Button onClick={() => go("menu")}>Volver al menú</Button></div>;
  return (
    <div className="screen detail-page">
      <div className="detail-photo" style={{ backgroundPosition: cropOf(selected.name) }}>
        <button className="icon-button white" onClick={() => go("menu")} aria-label="Volver"><Icon name="arrow" /></button>
        <button className="icon-button white"><Icon name="heart" /></button>
      </div>
      <div className="detail-content">
        {selected.name === "Completo italiano" && <span className="tag">Más pedido</span>}
        <h1>{selected.name}</h1>
        <h2>{clp(selected.price)}</h2>
        <p>{selected.description}</p>
      </div>
      <div className="add-bar">
        <div className="stepper"><button aria-label="Menos" onClick={() => setQty(Math.max(1, qty - 1))}><Icon name="minus" size={17} /></button><strong>{qty}</strong><button aria-label="Más" onClick={() => setQty(Math.min(20, qty + 1))}><Icon name="plus" size={17} /></button></div>
        <button className="cta" onClick={() => { addToCart(selected, qty); go("cart"); }}><span>Agregar</span><strong>{clp(selected.price * qty)}</strong></button>
      </div>
    </div>
  );
}

function CartNotice() {
  const { cartNotice, clearCartNotice } = useApp();
  if (!cartNotice) return null;
  return (
    <div className="notice cart-notice" role="alert">
      <Icon name="help" size={20} /><p><strong>Actualizamos tu carrito.</strong><br />{cartNotice}</p>
      <button aria-label="Cerrar aviso" onClick={clearCartNotice}>×</button>
    </div>
  );
}

function Cart() {
  const { go, cart, changeQty, cartNote, setCartNote, reloadMenu } = useApp();
  // Al abrir el carrito se vuelve a consultar el menu: si algo se agoto, se saca y se avisa.
  useEffect(() => { reloadMenu(); }, [reloadMenu]);
  const subtotal = cart.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const total = subtotal + DELIVERY_FEE + SERVICE_FEE;
  if (cart.length === 0) {
    return (
      <div className="screen-content cart-page">
        <h1>Tu carrito</h1>
        <CartNotice />
        <p className="empty-state">Tu carrito está vacío. ¡Agrega algo rico!</p>
        <Button onClick={() => go("menu")}>Ver el menú</Button>
      </div>
    );
  }
  return (
    <div className="screen-content cart-page">
      <h1>Tu carrito</h1>
      <CartNotice />
      <p className="restaurant-label">La Picada de Don Tito</p>
      {cart.map(({ product, qty }) => (
        <div className="cart-item" key={product.id}>
          <div className="cart-thumb" style={{ backgroundPosition: cropOf(product.name) }} />
          <div><h3>{product.name}</h3><p>{product.description}</p></div>
          <div className="cart-price"><strong>{clp(product.price * qty)}</strong><div className="mini-stepper"><button aria-label="Menos" onClick={() => changeQty(product.id, -1)}>−</button><span>{qty}</span><button aria-label="Más" onClick={() => changeQty(product.id, 1)}>+</button></div></div>
        </div>
      ))}
      <button className="add-more" onClick={() => go("menu")}><Icon name="plus" size={18} /> Agregar más productos</button>
      <div className="note-card"><h3>Nota para el local</h3><input placeholder="Ej. Tocar el timbre al llegar" value={cartNote} onChange={(e) => setCartNote(e.target.value)} maxLength={300} /></div>
      <div className="summary">
        <div><span>Subtotal</span><span>{clp(subtotal)}</span></div><div><span>Envío</span><span>{clp(DELIVERY_FEE)}</span></div><div><span>Tarifa de servicio</span><span>{clp(SERVICE_FEE)}</span></div>
        <hr /><div className="total"><strong>Total</strong><strong>{clp(total)}</strong></div>
      </div>
      <div className="bottom-cta"><Button onClick={() => go("checkout")}>Continuar al pago · {clp(total)}</Button></div>
    </div>
  );
}

function Checkout() {
  const { go, cart, cartNote, clearCart, openOrder, address, reloadMenu } = useApp();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const subtotal = cart.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const total = subtotal + DELIVERY_FEE + SERVICE_FEE;

  const pay = async () => {
    if (!address) { setError("Agrega una dirección de entrega antes de pagar."); setEditing(true); return; }
    setBusy(true); setError("");
    try {
      const order = await api.createOrder({
        items: cart.map((l) => ({ product_id: l.product.id, quantity: l.qty })),
        address, note: cartNote,
      });
      clearCart();
      openOrder(order.id, "tracking");
    } catch (e) {
      const message = (e as Error).message;
      // Un producto se agoto mientras el cliente pagaba: se actualiza el carrito y se vuelve a el.
      if (message.includes("agotado")) { reloadMenu(); setBusy(false); go("cart"); return; }
      setError(message);
    }
    setBusy(false);
  };

  return (
    <div className="screen no-nav checkout-page">
      <Header title="Confirmar pedido" onBack={() => go("cart")} />
      <main className="padded">
        <section className="checkout-section"><div className="section-title"><span className="soft-icon"><Icon name="pin" size={20} /></span><div><small>DIRECCIÓN DE ENTREGA</small><h3>{address || "Sin dirección"}</h3><p>{address ? "Revisa que esté completa" : "Agrégala para poder pagar"}</p></div><button onClick={() => setEditing(true)}>{address ? "Cambiar" : "Agregar"}</button></div></section>
        <section className="checkout-section"><div className="section-title"><span className="soft-icon"><Icon name="clock" size={20} /></span><div><small>TIEMPO ESTIMADO</small><h3>20–30 minutos</h3><p>Entrega lo antes posible</p></div></div></section>
        <h2>Método de pago</h2>
        <button className="payment selected"><span className="card-brand">VISA</span><span><strong>•••• 4242</strong><small>Pago simulado (prototipo)</small></span><i><Icon name="check" size={14} /></i></button>
        <div className="secure"><Icon name="card" size={18} /><span>En esta versión no se realiza ningún cobro real.</span></div>
        <div className="summary compact"><div><span>Productos</span><span>{clp(subtotal)}</span></div><div><span>Envío y servicio</span><span>{clp(DELIVERY_FEE + SERVICE_FEE)}</span></div><hr/><div className="total"><strong>Total</strong><strong>{clp(total)}</strong></div></div>
        <ErrorText>{error}</ErrorText>
      </main>
      {editing && <AddressSheet onClose={() => setEditing(false)} />}
      <div className="bottom-cta"><Button onClick={pay} disabled={busy || cart.length === 0}>{busy ? "Enviando pedido..." : `Pagar ${clp(total)}`}</Button></div>
    </div>
  );
}

function Tracking() {
  const { go, orderId } = useApp();
  const { order, error } = useOrder(orderId, true);
  if (!order) return <div className="screen no-nav tracking-page"><Header title="Pedido" onBack={() => go("orders")} /><p className="empty-state">{error || "Cargando pedido..."}</p></div>;

  const current = statusIndex(order.status);
  const start = toDate(order.created_at);
  const eta = `${hhmm(new Date(start.getTime() + 20 * 60000))} – ${hhmm(new Date(start.getTime() + 30 * 60000))}`;

  return (
    <div className="screen no-nav tracking-page">
      <Header title={`Pedido #FP-${order.id}`} onBack={() => go("orders")} action={<button className="help-link"><Icon name="help" size={21} /></button>} />
      <div className="map">
        <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
        <div className="route-line" />
        <span className="map-label one">Av. Providencia</span><span className="map-label two">Los Leones</span>
        <span className="map-pin shop">T</span><span className="map-pin courier"><Icon name="bag" size={17} /></span><span className="map-pin destination"><Icon name="home" size={17} /></span>
        <button><Icon name="location" size={19} /></button>
      </div>
      <div className="tracking-sheet">
        <div className="handle" />
        <p className="eyebrow">{current === 4 ? "ENTREGADO" : "LLEGADA ESTIMADA"}</p><h1>{current === 4 ? "¡Listo!" : eta}</h1><p>{STATUS_TEXT[current]}</p>
        <div className="status-steps">
          {STATUS_LABEL.map((step, index) => <div className={index <= current && (index < current || current === 4) ? "done" : index === current ? "current" : ""} key={step}><span>{index < current || current === 4 ? <Icon name="check" size={13} /> : index + 1}</span><p>{step}</p></div>)}
        </div>
        <div className="order-update"><span className="soft-icon"><Icon name="clock" size={19} /></span><div><strong>{STATUS_LABEL[current]}</strong><p>{STATUS_TEXT[current]}</p></div><small>{hhmm(new Date())}</small></div>
        {current < 4 && <p className="hint live-hint">El local actualiza el estado desde su panel; esta pantalla se refresca sola.</p>}
        <Button onClick={() => go("code")}>Ver código de entrega</Button>
      </div>
    </div>
  );
}

function DeliveryCode() {
  const { go, orderId } = useApp();
  const { order, error } = useOrder(orderId, true);
  const delivered = order?.status === "delivered";
  return (
    <div className="screen no-nav code-page">
      <Header title="Código de entrega" onBack={() => go("tracking")} />
      <main className="centered-content">
        <div className="delivery-illustration"><span><Icon name="bag" size={31} /></span><i className="dot one"/><i className="dot two"/></div>
        <p className="eyebrow">PEDIDO #FP-{orderId}</p>
        <h1>Confirma tu entrega</h1>
        <p>Cuando llegue tu pedido, dile este código de 4 dígitos a la persona repartidora.</p>
        <div className="code-digits">{(order?.delivery_code ?? "····").split("").map((d, i) => <span key={i}>{d}</span>)}</div>
        <ErrorText>{error}</ErrorText>
        <div className="notice"><Icon name="help" size={20} /><p><strong>No compartas este código antes.</strong><br/>Solo entrégalo cuando tengas tu pedido en las manos.</p></div>
      </main>
      <div className="bottom-cta">
        {!delivered && <p className="hint">Podrás evaluar el pedido cuando figure como entregado.</p>}
        <Button onClick={() => go("rating")} disabled={!delivered}>Ya recibí mi pedido</Button>
      </div>
    </div>
  );
}

function Rating() {
  const { go, orderId } = useApp();
  const { order } = useOrder(orderId);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const toggle = (c: string) => setChips(chips.includes(c) ? chips.filter((x) => x !== c) : [...chips, c]);

  const send = async () => {
    if (!rating) { setError("Toca una estrella para evaluar."); return; }
    setBusy(true); setError("");
    try {
      await api.rateOrder(orderId!, rating, [...chips, comment].filter(Boolean).join(". "));
      go("orders");
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="screen no-nav rating-page">
      <Header title="Tu opinión importa" onBack={() => go("orders")} />
      <main className="padded">
        <div className="rating-photo" />
        <p className="eyebrow">{order?.status === "delivered" ? "PEDIDO ENTREGADO" : "TU PEDIDO"}</p><h1>¿Qué tal estuvo todo?</h1><p className="muted">Ayuda a La Picada de Don Tito y a otros clientes con tu experiencia.</p>
        <div className="stars">{[1,2,3,4,5].map(star => <button key={star} aria-label={`${star} estrellas`} onClick={() => setRating(star)} className={star <= rating ? "filled" : ""}><Icon name="star" size={35} fill={star <= rating ? "currentColor" : "none"} /></button>)}</div>
        <p className="rating-hint">{rating ? "¡Gracias por tu evaluación!" : "Toca una estrella para evaluar"}</p>
        <h3>¿Qué destacas?</h3><div className="feedback-chips">{["Comida rica", "Buena presentación", "Entrega rápida"].map((c) => <button key={c} className={chips.includes(c) ? "selected" : ""} onClick={() => toggle(c)}>{c}</button>)}</div>
        <label>Cuéntanos más<textarea placeholder="Escribe tu comentario aquí..." value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} /></label>
        <ErrorText>{error}</ErrorText>
        <Button onClick={send} disabled={busy}>{busy ? "Enviando..." : "Enviar evaluación"}</Button>
      </main>
    </div>
  );
}

function Orders() {
  const { openOrder } = useApp();
  const [tab, setTab] = useState<"active" | "history">("active");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api.orders().then(setOrders).catch((e: Error) => setError(e.message)); }, []);

  const active = (orders ?? []).filter((o) => o.status !== "delivered");
  const history = (orders ?? []).filter((o) => o.status === "delivered");
  const units = (o: Order) => o.items.reduce((s, i) => s + i.quantity, 0);
  const months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  return (
    <main className="screen-content orders-page">
      <h1>Mis pedidos</h1>
      <div className="tabs"><button className={tab === "active" ? "selected" : ""} onClick={() => setTab("active")}>En curso</button><button className={tab === "history" ? "selected" : ""} onClick={() => setTab("history")}>Historial</button></div>
      <ErrorText>{error}</ErrorText>
      {orders === null && !error && <p className="empty-state">Cargando pedidos...</p>}
      {tab === "active" && orders !== null && active.length === 0 && <p className="empty-state">No tienes pedidos en curso.</p>}
      {tab === "active" && active.map((o) => {
        const idx = statusIndex(o.status);
        const start = toDate(o.created_at);
        return (
          <button className="active-order" key={o.id} onClick={() => openOrder(o.id, "tracking")}>
            <div className="order-card-top"><span className="order-thumb"/><div><small>{STATUS_LABEL[idx].toUpperCase()}</small><h3>La Picada de Don Tito</h3><p>{units(o)} producto{units(o) > 1 ? "s" : ""} · {clp(o.total)}</p></div><Icon name="chevron" /></div>
            <div className="order-progress">{STATUS_LABEL.map((s, i) => <span key={s} className={i <= idx ? "on" : ""} style={i <= idx ? { background: "var(--burgundy)" } : undefined} />)}</div>
            <div className="order-bottom"><span>Llegada estimada</span><strong>{hhmm(new Date(start.getTime() + 20 * 60000))} – {hhmm(new Date(start.getTime() + 30 * 60000))}</strong></div>
          </button>
        );
      })}
      {tab === "history" && orders !== null && history.length === 0 && <p className="empty-state">Aún no tienes pedidos entregados.</p>}
      {tab === "history" && history.map((o) => {
        const d = toDate(o.created_at);
        return (
          <div className="history-card" key={o.id}>
            <span className="history-date">{d.getDate()}<br/><small>{months[d.getMonth()]}</small></span>
            <div><h3>La Picada de Don Tito</h3><p>{units(o)} producto{units(o) > 1 ? "s" : ""} · {clp(o.total)}</p><span>Entregado{o.rating ? ` · ${o.rating}★` : ""}</span></div>
            {o.rating ? <Icon name="check" size={18}/> : <button onClick={() => openOrder(o.id, "rating")}>Evaluar</button>}
          </div>
        );
      })}
    </main>
  );
}

function Profile() {
  const { go, user, logout } = useApp();
  const rows: { icon: IconName; title: string; subtitle: string; screen?: Screen }[] = [
    { icon: "receipt", title: "Mis pedidos", subtitle: "Revisa tu historial", screen: "orders" },
    { icon: "pin", title: "Mis direcciones", subtitle: "Casa, trabajo y más" },
    { icon: "card", title: "Métodos de pago", subtitle: "Tarjetas guardadas" },
    { icon: "help", title: "Ayuda y soporte", subtitle: "¿Necesitas una mano?" },
  ];
  return (
    <main className="screen-content profile-page">
      <h1>Mi perfil</h1>
      <div className="profile-card"><div className="large-avatar">{user ? initials(user.name) : ""}</div><div><h2>{user?.name}</h2><p>{user?.email}</p></div></div>
      <p className="eyebrow">TU CUENTA</p>
      <div className="profile-menu">{rows.map(row => <button key={row.title} onClick={() => row.screen && go(row.screen)}><span className="soft-icon"><Icon name={row.icon} size={20}/></span><div><strong>{row.title}</strong><small>{row.subtitle}</small></div><Icon name="chevron" size={18}/></button>)}</div>
      <button className="logout" onClick={logout}><Icon name="logout" size={20}/> Cerrar sesión</button>
      <p className="version">FoodPlease · Versión 1.0</p>
    </main>
  );
}

// ---------------------------------------------------------------------------
// App: estado global y navegacion
// ---------------------------------------------------------------------------
export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [booting, setBooting] = useState(!!getToken());
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartNote, setCartNote] = useState("");
  const [cartNotice, setCartNotice] = useState("");
  const [address, setAddress] = useState(() => { try { return localStorage.getItem(ADDRESS_KEY) ?? ""; } catch { return ""; } });
  const online = useOnline();
  const [selected, setSelected] = useState<Product | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);

  const reloadMenu = useCallback(() => {
    Promise.all([api.products(), api.categories()])
      .then(([p, c]) => {
        setProducts(p);
        // Sincroniza el carrito con el menu: saca lo agotado y actualiza precios.
        setCart((current) => {
          const fresh = new Map(p.map((x) => [x.id, x]));
          const removed = current.filter((l) => !fresh.has(l.product.id)).map((l) => l.product.name);
          if (removed.length) setCartNotice(`${removed.join(", ")} se ${removed.length > 1 ? "agotaron" : "agotó"} y lo sacamos de tu carrito.`);
          return current.filter((l) => fresh.has(l.product.id)).map((l) => ({ ...l, product: fresh.get(l.product.id)! }));
        });
        // Solo se muestran categorias que tengan productos disponibles, en el orden de creacion
        setCategories(c.filter((cat) => p.some((x) => x.category_id === cat.id)).sort((x, y) => x.id - y.id));
        setMenuError("");
      })
      .catch((e: Error) => setMenuError(e.message));
  }, []);

  // Si hay una sesion guardada, se restaura al abrir la app.
  useEffect(() => {
    if (!getToken()) return;
    api.me().then((u) => { setUser(u); setScreen("home"); }).catch(() => setToken(null)).finally(() => setBooting(false));
  }, []);

  useEffect(() => { if (user && !user.is_staff) reloadMenu(); }, [user, reloadMenu]);

  const ctx: AppCtx = {
    go: setScreen, user, products, categories, menuError, reloadMenu, cart, cartNote, setCartNote,
    cartNotice, clearCartNotice: () => setCartNotice(""), address,
    saveAddress: (a) => { setAddress(a); try { localStorage.setItem(ADDRESS_KEY, a); } catch { /* sin almacenamiento */ } },
    selected, categoryId, setCategoryId, orderId,
    authenticate: (token, u, remember = true) => { setToken(token, remember); setUser(u); setScreen("home"); },
    logout: () => { setToken(null); setUser(null); setCart([]); setCartNotice(""); setOrderId(null); setScreen("login"); },
    addToCart: (product, qty) => setCart((c) => c.some((l) => l.product.id === product.id)
      ? c.map((l) => l.product.id === product.id ? { ...l, qty: Math.min(20, l.qty + qty) } : l)
      : [...c, { product, qty }]),
    changeQty: (id, delta) => setCart((c) => c.map((l) => l.product.id === id ? { ...l, qty: l.qty + delta } : l).filter((l) => l.qty > 0)),
    clearCart: () => { setCart([]); setCartNote(""); },
    openProduct: (p) => { setSelected(p); setScreen("detail"); },
    openOrder: (id, next = "tracking") => { setOrderId(id); setScreen(next); },
  };

  const pages: Record<Screen, ReactNode> = {
    login: <Login />, signup: <Signup />, home: <Home />, search: <Search />,
    menu: <Menu />, detail: <Detail />, cart: <Cart />, checkout: <Checkout />,
    tracking: <Tracking />, code: <DeliveryCode />, rating: <Rating />,
    orders: <Orders />, profile: <Profile />,
  };
  const showNav = ["home", "search", "cart", "orders", "profile"].includes(screen);
  // La cuenta del local no usa la app del cliente: abre su panel web.
  if (user?.is_staff && !booting) return <LocalPanel user={user} onLogout={ctx.logout} offline={!online} />;
  return (
    <Ctx.Provider value={ctx}>
      <div className="app-shell">
        <div className="phone">
          <div className="status-bar"><span>{hhmm(new Date())}</span><div><i/><i/><b/></div></div>
          {!online && <div className="offline-banner" role="status">Sin conexión. Revisa tu red; tu carrito se mantiene.</div>}
          <div className="app-viewport" key={screen}>{booting ? <p className="empty-state">Cargando...</p> : pages[screen]}</div>
          {showNav && !booting && <BottomNav screen={screen} />}
        </div>
        <div className="prototype-note">FoodPlease · App del cliente</div>
      </div>
    </Ctx.Provider>
  );
}
