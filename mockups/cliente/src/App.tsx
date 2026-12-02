import { useState, type ReactNode } from "react";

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

const products = [
  { name: "Completo italiano", price: "$3.500", description: "Vienesa, palta, tomate y mayonesa", crop: "20% 26%", tag: "Más pedido" },
  { name: "Empanada de pino", price: "$2.800", description: "Horneada", crop: "76% 18%" },
  { name: "Churrasco italiano", price: "$5.200", description: "Carne, palta, tomate y mayonesa", crop: "53% 75%" },
  { name: "Bebida 350 ml", price: "$1.500", description: "Elige tu sabor favorito", crop: "5% 70%" },
  { name: "Jugo natural 400 ml", price: "$1.800", description: "Fruta natural de temporada", crop: "93% 72%" },
];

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

function BottomNav({ screen, go }: { screen: Screen; go: (screen: Screen) => void }) {
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const active = screen === item.screen || (item.screen === "orders" && ["tracking", "code", "rating"].includes(screen));
        return (
          <button key={item.label} className={active ? "active" : ""} onClick={() => go(item.screen)}>
            <span className="nav-icon"><Icon name={item.icon} size={21} /></span>
            <span>{item.label}</span>
            {item.screen === "cart" && <i>1</i>}
          </button>
        );
      })}
    </nav>
  );
}

function Login({ go }: { go: (screen: Screen) => void }) {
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
        <label>Correo electrónico<input placeholder="tu@correo.cl" type="email" /></label>
        <label>Contraseña<input placeholder="Ingresa tu contraseña" type="password" /></label>
        <button className="forgot">¿Olvidaste tu contraseña?</button>
        <Button onClick={() => go("home")}>Iniciar sesión</Button>
        <p className="auth-switch">¿Aún no tienes cuenta? <button onClick={() => go("signup")}>Crear cuenta</button></p>
      </div>
    </div>
  );
}

function Signup({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen no-nav">
      <Header title="Crear cuenta" onBack={() => go("login")} />
      <main className="padded signup">
        <div className="mini-logo">FP</div>
        <h2>Partamos por tus datos</h2>
        <p className="muted">Así podremos mantenerte al tanto de tus pedidos.</p>
        <label>Nombre completo<input placeholder="Ej. Camila Soto" /></label>
        <label>Correo electrónico<input placeholder="tu@correo.cl" type="email" /></label>
        <label>Teléfono<input placeholder="+56 9 1234 5678" /></label>
        <label>Contraseña<input placeholder="Mínimo 8 caracteres" type="password" /></label>
        <label className="checkbox"><input type="checkbox" defaultChecked /> <span>Acepto los términos y la política de privacidad.</span></label>
        <Button onClick={() => go("home")}>Crear mi cuenta</Button>
      </main>
    </div>
  );
}

function Home({ go }: { go: (screen: Screen) => void }) {
  return (
    <main className="screen-content home">
      <div className="home-top">
        <button className="address">
          <span className="pin"><Icon name="pin" size={19} /></span>
          <span><small>ENTREGAR EN</small><strong>Av. Providencia 1234</strong><em>Ubicación sugerida por GPS</em></span>
          <Icon name="chevron" size={18} />
        </button>
        <button className="avatar" onClick={() => go("profile")}>CS</button>
      </div>
      <h1>¿Qué se te antoja<br />hoy, Camila?</h1>
      <button className="search-bar" onClick={() => go("search")}><Icon name="search" size={20} /><span>Buscar restaurantes o platos</span></button>
      <button className="promo" onClick={() => go("menu")}>
        <div><span>HOY ES UN BUEN DÍA</span><strong>20% de descuento</strong><p>En tu primer pedido</p><b>Ver oferta <span>→</span></b></div>
        <div className="promo-image" />
      </button>
      <div className="section-heading"><h2>Explora por categoría</h2></div>
      <div className="chips">
        <button className="selected">Principal</button><button>Bebida</button><button>Postre</button>
      </div>
      <div className="section-heading"><h2>Cerca de ti</h2><button onClick={() => go("menu")}>Ver todos</button></div>
      <button className="restaurant-card" onClick={() => go("menu")}>
        <div className="restaurant-photo"><span>Picada chilena</span></div>
        <div className="restaurant-info">
          <div><h3>La Picada de Don Tito</h3><p>Sándwiches · Comida chilena</p></div>
          <strong><Icon name="star" size={14} fill="currentColor" /> 4,8</strong>
        </div>
        <div className="restaurant-meta"><span><Icon name="clock" size={15} /> 20–30 min</span><span>Envío $1.290</span></div>
      </button>
    </main>
  );
}

function Search({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen-content search-page">
      <h1>Buscar</h1>
      <div className="search-bar focused"><Icon name="search" size={20} /><input autoFocus placeholder="¿Qué quieres comer?" /></div>
      <p className="eyebrow">BÚSQUEDAS POPULARES</p>
      <div className="popular"><button onClick={() => go("menu")}>Completo italiano</button><button>Empanadas</button><button>Churrasco</button><button>Jugo natural</button></div>
      <div className="section-heading"><h2>Un favorito cerca de ti</h2></div>
      <button className="search-result" onClick={() => go("menu")}>
        <div className="result-photo" /><div><h3>La Picada de Don Tito</h3><p>20–30 min · Envío $1.290</p><span><Icon name="star" size={13} fill="currentColor" /> 4,8</span></div><Icon name="chevron" />
      </button>
    </div>
  );
}

function Menu({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen menu-page">
      <div className="menu-hero">
        <button className="icon-button white" onClick={() => go("home")}><Icon name="arrow" /></button>
        <button className="icon-button white"><Icon name="heart" /></button>
      </div>
      <div className="menu-intro">
        <div className="title-line"><h1>La Picada de Don Tito</h1><span><Icon name="star" size={14} fill="currentColor" /> 4,8</span></div>
        <p>Sándwiches · Comida chilena · $$</p>
        <div><span><Icon name="clock" size={15} /> 20–30 min</span><span>Envío $1.290</span></div>
      </div>
      <div className="sticky-categories"><button className="selected">Principal</button><button>Bebida</button><button>Postre</button></div>
      <div className="product-list">
        <h2>Los favoritos</h2>
        {products.map((product, index) => (
          <button className="product-card" key={product.name} onClick={() => index === 0 ? go("detail") : go("cart")}>
            <div className="product-copy">{product.tag && <span className="tag">{product.tag}</span>}<h3>{product.name}</h3><p>{product.description}</p><strong>{product.price}</strong></div>
            <div className="product-photo" style={{ backgroundPosition: product.crop }}><span><Icon name="plus" size={19} /></span></div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Detail({ go }: { go: (screen: Screen) => void }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="screen detail-page">
      <div className="detail-photo">
        <button className="icon-button white" onClick={() => go("menu")}><Icon name="arrow" /></button>
        <button className="icon-button white"><Icon name="heart" /></button>
      </div>
      <div className="detail-content">
        <span className="tag">Más pedido</span>
        <h1>Completo italiano</h1>
        <h2>$3.500</h2>
        <p>Vienesa, palta, tomate fresco y mayonesa casera en pan suave recién horneado.</p>
        <hr />
        <div className="option-title"><div><h3>¿Algo más?</h3><p>Selecciona una opción</p></div><span>Opcional</span></div>
        <label className="radio-row"><span>Extra palta</span><span>+$900 <input type="checkbox" /></span></label>
        <label className="radio-row"><span>Sin mayonesa</span><span><input type="checkbox" /></span></label>
        <label>Nota para el local<textarea placeholder="Ej. Sin tomate, por favor" /></label>
      </div>
      <div className="add-bar">
        <div className="stepper"><button onClick={() => setQty(Math.max(1, qty - 1))}><Icon name="minus" size={17} /></button><strong>{qty}</strong><button onClick={() => setQty(qty + 1)}><Icon name="plus" size={17} /></button></div>
        <button className="cta" onClick={() => go("cart")}><span>Agregar</span><strong>${(3500 * qty).toLocaleString("es-CL")}</strong></button>
      </div>
    </div>
  );
}

function Cart({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen-content cart-page">
      <h1>Tu carrito</h1>
      <p className="restaurant-label">La Picada de Don Tito</p>
      <div className="cart-item">
        <div className="cart-thumb" />
        <div><h3>Completo italiano</h3><p>Sin modificaciones</p><button onClick={() => go("detail")}>Editar</button></div>
        <div className="cart-price"><strong>$3.500</strong><div className="mini-stepper"><button>−</button><span>1</span><button>+</button></div></div>
      </div>
      <button className="add-more" onClick={() => go("menu")}><Icon name="plus" size={18} /> Agregar más productos</button>
      <div className="note-card"><h3>Nota para el local</h3><input placeholder="Ej. Tocar el timbre al llegar" /></div>
      <div className="summary">
        <div><span>Subtotal</span><span>$3.500</span></div><div><span>Envío</span><span>$1.290</span></div><div><span>Tarifa de servicio</span><span>$410</span></div>
        <hr /><div className="total"><strong>Total</strong><strong>$5.200</strong></div>
      </div>
      <div className="bottom-cta"><Button onClick={() => go("checkout")}>Continuar al pago · $5.200</Button></div>
    </div>
  );
}

function Checkout({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen no-nav checkout-page">
      <Header title="Confirmar pedido" onBack={() => go("cart")} />
      <main className="padded">
        <section className="checkout-section"><div className="section-title"><span className="soft-icon"><Icon name="pin" size={20} /></span><div><small>DIRECCIÓN DE ENTREGA</small><h3>Av. Providencia 1234</h3><p>Depto. 502, Providencia</p></div><button>Cambiar</button></div></section>
        <section className="checkout-section"><div className="section-title"><span className="soft-icon"><Icon name="clock" size={20} /></span><div><small>TIEMPO ESTIMADO</small><h3>20–30 minutos</h3><p>Entrega lo antes posible</p></div></div></section>
        <h2>Método de pago</h2>
        <button className="payment selected"><span className="card-brand">VISA</span><span><strong>•••• 4242</strong><small>Vence 08/28</small></span><i><Icon name="check" size={14} /></i></button>
        <button className="payment"><span className="soft-icon"><Icon name="plus" size={19} /></span><strong>Agregar otra tarjeta</strong><Icon name="chevron" size={18} /></button>
        <div className="secure"><Icon name="card" size={18} /><span>Tu pago está protegido y encriptado.</span></div>
        <div className="summary compact"><div><span>Productos</span><span>$3.500</span></div><div><span>Envío y servicio</span><span>$1.700</span></div><hr/><div className="total"><strong>Total</strong><strong>$5.200</strong></div></div>
      </main>
      <div className="bottom-cta"><Button onClick={() => go("tracking")}>Pagar $5.200</Button></div>
    </div>
  );
}

const trackingSteps = ["Recibido", "En preparación", "Listo", "En camino", "Entregado"];

function Tracking({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen no-nav tracking-page">
      <Header title="Pedido #FP-2481" onBack={() => go("orders")} action={<button className="help-link"><Icon name="help" size={21} /></button>} />
      <div className="map">
        <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
        <div className="route-line" />
        <span className="map-label one">Av. Providencia</span><span className="map-label two">Los Leones</span>
        <span className="map-pin shop">T</span><span className="map-pin courier"><Icon name="bag" size={17} /></span><span className="map-pin destination"><Icon name="home" size={17} /></span>
        <button><Icon name="location" size={19} /></button>
      </div>
      <div className="tracking-sheet">
        <div className="handle" />
        <p className="eyebrow">LLEGADA ESTIMADA</p><h1>12:35 – 12:45</h1><p>Tu pedido está siendo preparado con cariño.</p>
        <div className="status-steps">
          {trackingSteps.map((step, index) => <div className={index < 2 ? "done" : index === 2 ? "current" : ""} key={step}><span>{index < 2 ? <Icon name="check" size={13} /> : index + 1}</span><p>{step}</p></div>)}
        </div>
        <div className="order-update"><span className="soft-icon"><Icon name="clock" size={19} /></span><div><strong>En preparación</strong><p>Don Tito ya está preparando tu pedido.</p></div><small>12:08</small></div>
        <Button onClick={() => go("code")}>Ver código de entrega</Button>
      </div>
    </div>
  );
}

function DeliveryCode({ go }: { go: (screen: Screen) => void }) {
  return (
    <div className="screen no-nav code-page">
      <Header title="Código de entrega" onBack={() => go("tracking")} />
      <main className="centered-content">
        <div className="delivery-illustration"><span><Icon name="bag" size={31} /></span><i className="dot one"/><i className="dot two"/></div>
        <p className="eyebrow">PEDIDO #FP-2481</p>
        <h1>Confirma tu entrega</h1>
        <p>Cuando llegue tu pedido, dile este código de 4 dígitos a la persona repartidora.</p>
        <div className="code-digits"><span>4</span><span>8</span><span>2</span><span>1</span></div>
        <div className="notice"><Icon name="help" size={20} /><p><strong>No compartas este código antes.</strong><br/>Solo entrégalo cuando tengas tu pedido en las manos.</p></div>
      </main>
      <div className="bottom-cta"><Button onClick={() => go("rating")}>Ya recibí mi pedido</Button></div>
    </div>
  );
}

function Rating({ go }: { go: (screen: Screen) => void }) {
  const [rating, setRating] = useState(0);
  return (
    <div className="screen no-nav rating-page">
      <Header title="Tu opinión importa" onBack={() => go("orders")} />
      <main className="padded">
        <div className="rating-photo" />
        <p className="eyebrow">PEDIDO ENTREGADO</p><h1>¿Qué tal estuvo todo?</h1><p className="muted">Ayuda a La Picada de Don Tito y a otros clientes con tu experiencia.</p>
        <div className="stars">{[1,2,3,4,5].map(star => <button key={star} onClick={() => setRating(star)} className={star <= rating ? "filled" : ""}><Icon name="star" size={35} fill={star <= rating ? "currentColor" : "none"} /></button>)}</div>
        <p className="rating-hint">{rating ? "¡Gracias por tu evaluación!" : "Toca una estrella para evaluar"}</p>
        <h3>¿Qué destacas?</h3><div className="feedback-chips"><button>Comida rica</button><button>Buena presentación</button><button>Entrega rápida</button></div>
        <label>Cuéntanos más<textarea placeholder="Escribe tu comentario aquí..." /></label>
        <Button onClick={() => go("orders")}>Enviar evaluación</Button>
        <button className="complaint"><Icon name="help" size={18} /> Tengo un problema con mi pedido</button>
      </main>
    </div>
  );
}

function Orders({ go }: { go: (screen: Screen) => void }) {
  return (
    <main className="screen-content orders-page">
      <h1>Mis pedidos</h1>
      <div className="tabs"><button className="selected">En curso</button><button>Historial</button></div>
      <button className="active-order" onClick={() => go("tracking")}>
        <div className="order-card-top"><span className="order-thumb"/><div><small>EN PREPARACIÓN</small><h3>La Picada de Don Tito</h3><p>1 producto · $5.200</p></div><Icon name="chevron" /></div>
        <div className="order-progress"><span/><span/><span/><span/><span/></div>
        <div className="order-bottom"><span>Llegada estimada</span><strong>12:35 – 12:45</strong></div>
      </button>
      <p className="eyebrow">ANTERIORES</p>
      <div className="history-card"><span className="history-date">12<br/><small>MAY</small></span><div><h3>La Picada de Don Tito</h3><p>2 productos · $8.400</p><span>Entregado</span></div><button onClick={() => go("rating")}>Evaluar</button></div>
      <div className="history-card"><span className="history-date">28<br/><small>ABR</small></span><div><h3>Sushi Casa</h3><p>3 productos · $15.990</p><span>Entregado</span></div><Icon name="chevron" size={18}/></div>
    </main>
  );
}

function Profile({ go }: { go: (screen: Screen) => void }) {
  const rows: { icon: IconName; title: string; subtitle: string; screen?: Screen }[] = [
    { icon: "receipt", title: "Mis pedidos", subtitle: "Revisa tu historial", screen: "orders" },
    { icon: "pin", title: "Mis direcciones", subtitle: "Casa, trabajo y más" },
    { icon: "card", title: "Métodos de pago", subtitle: "Tarjetas guardadas" },
    { icon: "help", title: "Ayuda y soporte", subtitle: "¿Necesitas una mano?" },
  ];
  return (
    <main className="screen-content profile-page">
      <h1>Mi perfil</h1>
      <div className="profile-card"><div className="large-avatar">CS</div><div><h2>Camila Soto</h2><p>camila.soto@correo.cl</p><button>Editar perfil</button></div></div>
      <p className="eyebrow">TU CUENTA</p>
      <div className="profile-menu">{rows.map(row => <button key={row.title} onClick={() => row.screen && go(row.screen)}><span className="soft-icon"><Icon name={row.icon} size={20}/></span><div><strong>{row.title}</strong><small>{row.subtitle}</small></div><Icon name="chevron" size={18}/></button>)}</div>
      <button className="logout" onClick={() => go("login")}><Icon name="logout" size={20}/> Cerrar sesión</button>
      <p className="version">FoodPlease · Versión 1.0</p>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const go = (next: Screen) => { setScreen(next); };
  const pages: Record<Screen, ReactNode> = {
    login: <Login go={go} />, signup: <Signup go={go} />, home: <Home go={go} />, search: <Search go={go} />,
    menu: <Menu go={go} />, detail: <Detail go={go} />, cart: <Cart go={go} />, checkout: <Checkout go={go} />,
    tracking: <Tracking go={go} />, code: <DeliveryCode go={go} />, rating: <Rating go={go} />,
    orders: <Orders go={go} />, profile: <Profile go={go} />,
  };
  const showNav = ["home", "search", "cart", "orders", "profile"].includes(screen);
  return (
    <div className="app-shell">
      <div className="phone">
        <div className="status-bar"><span>9:41</span><div><i/><i/><b/></div></div>
        <div className="app-viewport" key={screen}>{pages[screen]}</div>
        {showNav && <BottomNav screen={screen} go={go} />}
      </div>
      <div className="prototype-note">Prototipo interactivo · FoodPlease</div>
    </div>
  );
}
