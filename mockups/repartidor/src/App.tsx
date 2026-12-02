import { useState, type ReactNode } from "react";

type Screen = "home" | "offer" | "active" | "confirm" | "earnings";
type IconName =
  | "home" | "orders" | "wallet" | "user" | "pin" | "route"
  | "phone" | "arrow" | "camera" | "check" | "bike" | "wifi" | "clock";

const icons: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-7 9 7"/><path d="M5.5 9.5V20h13V9.5M9.5 20v-6h5v6"/></>,
  orders: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></>,
  wallet: <><path d="M4 6.5h15a2 2 0 0 1 2 2V18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12"/><path d="M16 11h5v4h-5a2 2 0 0 1 0-4Z"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  route: <><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h3a3 3 0 0 0 3-3v-6a3 3 0 0 1 3-3h1"/></>,
  phone: <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-4-2-2 2c-3.5-1.5-6.5-4.5-8-8l2-2-2-4Z"/>,
  arrow: <path d="m15 18-6-6 6-6"/>,
  camera: <><rect x="3" y="6" width="18" height="14" rx="3"/><path d="m8 6 1.5-2h5L16 6"/><circle cx="12" cy="13" r="3"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  bike: <><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="m6 17 4-7h4l4 7M9 13h7M9 7h3l2 3"/></>,
  wifi: <><path d="M4 9a12 12 0 0 1 16 0M7 12a8 8 0 0 1 10 0M10 15a3 3 0 0 1 4 0"/><path d="m3 3 18 18"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
};

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function Logo() {
  return <div className="brand"><span>FP</span><div><strong>FoodPlease</strong><small>REPARTIDOR</small></div></div>;
}

function StatusBar() {
  return <div className="status-bar"><span>9:41</span><div><i/><i/><i/><b/></div></div>;
}

function Map({ active = false }: { active?: boolean }) {
  return (
    <div className={`map ${active ? "active-map" : ""}`}>
      <div className="park">PARQUE<br/>BUSTAMANTE</div>
      <span className="road r1"/><span className="road r2"/><span className="road r3"/><span className="road r4"/>
      <span className="route-line"/>
      <div className="map-pin restaurant"><Icon name="orders" size={17}/></div>
      {active && <div className="map-pin customer"><Icon name="pin" size={17}/></div>}
      <div className="courier"><Icon name="bike" size={18}/></div>
      <button className="locate" aria-label="Centrar mapa"><Icon name="route" size={20}/></button>
      <span className="street s1">Av. Providencia</span><span className="street s2">Rancagua</span>
    </div>
  );
}

function BottomNav({ screen, go }: { screen: Screen; go: (screen: Screen) => void }) {
  const items: { label: string; icon: IconName; target?: Screen }[] = [
    { label: "Inicio", icon: "home", target: "home" },
    { label: "Pedidos", icon: "orders", target: "active" },
    { label: "Ganancias", icon: "wallet", target: "earnings" },
    { label: "Perfil", icon: "user" },
  ];
  return <nav className="courier-nav">{items.map(item =>
    <button key={item.label} className={item.target === screen ? "selected" : ""} onClick={() => item.target && go(item.target)}>
      <Icon name={item.icon} size={21}/><span>{item.label}</span>
    </button>
  )}</nav>;
}

function Home({ go }: { go: (screen: Screen) => void }) {
  const [available, setAvailable] = useState(true);
  return <div className="screen">
    <header className="top-header"><Logo/><button className="avatar">MS</button></header>
    <main className="home-content">
      <p className="hello">Hola, Matías</p><h1>¿Listo para repartir?</h1>
      <button className={`availability ${available ? "on" : ""}`} onClick={() => setAvailable(!available)}>
        <span className="toggle-knob"><Icon name={available ? "check" : "wifi"} size={20}/></span>
        <span><strong>{available ? "Disponible" : "No disponible"}</strong><small>{available ? "Recibiendo ofertas" : "No recibirás ofertas"}</small></span>
      </button>
      <div className="map-wrap"><Map/><div className="area-pill"><span/>Zona Providencia · Alta demanda</div></div>
      <button className="incoming-card" onClick={() => go("offer")}>
        <span className="pulse"/><div><strong>Hay una nueva oferta cerca</strong><small>Toca para revisar el pedido</small></div><span className="chevron">›</span>
      </button>
    </main>
    <BottomNav screen="home" go={go}/>
  </div>;
}

function Offer({ go }: { go: (screen: Screen) => void }) {
  return <div className="screen offer-screen">
    <header className="offer-header"><Logo/><span className="offer-label">NUEVA OFERTA</span></header>
    <main className="offer-card">
      <div className="countdown"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle className="progress" cx="40" cy="40" r="34"/></svg><strong>18</strong><small>seg</small></div>
      <p className="eyebrow">RETIRO EN RESTAURANTE</p>
      <h1>La Picada de<br/>Don Tito</h1>
      <p className="offer-address"><Icon name="pin" size={18}/> Av. Manuel Montt 1642</p>
      <div className="trip-flow">
        <div><span className="dot pickup"/><p><small>HASTA EL LOCAL</small><strong>1,2 km</strong><em>~ 5 min</em></p></div>
        <i/>
        <div><span className="dot dropoff"/><p><small>HASTA EL CLIENTE</small><strong>3,8 km</strong><em>~ 14 min</em></p></div>
      </div>
      <div className="earn-box"><span>Ganancia estimada</span><strong>$4.850</strong><small>Incluye propina estimada</small></div>
      <button className="primary-button" onClick={() => go("active")}>Aceptar pedido</button>
      <button className="text-button" onClick={() => go("home")}>Rechazar</button>
    </main>
  </div>;
}

const steps = ["Ir al local", "Retirar", "Ir al cliente", "Entregar"];

function ActiveOrder({ go }: { go: (screen: Screen) => void }) {
  return <div className="screen active-screen">
    <div className="offline"><Icon name="wifi" size={16}/><span><strong>Sin conexión</strong>: tus datos se sincronizarán al recuperar la señal</span></div>
    <div className="active-map-wrap"><Map active/><button className="back-float" onClick={() => go("home")} aria-label="Volver"><Icon name="arrow"/></button></div>
    <div className="order-sheet">
      <div className="sheet-handle"/>
      <div className="step-progress">{steps.map((step, index) => <div className={index === 0 ? "current" : ""} key={step}><span>{index + 1}</span><small>{step}</small></div>)}</div>
      <div className="order-meta"><span>RETIRO</span><strong>Pedido #FP-2841</strong></div>
      <div className="destination"><span className="place-icon"><Icon name="orders" size={19}/></span><div><small>LA PICADA DE DON TITO</small><strong>Av. Manuel Montt 1642</strong><p>Providencia · A 1,2 km</p></div><button aria-label="Llamar al local"><Icon name="phone" size={21}/></button></div>
      <button className="primary-button" onClick={() => go("confirm")}>Llegué al local</button>
    </div>
  </div>;
}

function Confirmation({ go }: { go: (screen: Screen) => void }) {
  const [code, setCode] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const press = (key: string) => {
    if (key === "delete") return setCode(code.slice(0, -1));
    if (code.length < 4) setCode([...code, key]);
  };
  if (success) return <div className="screen success-screen">
    <Logo/><div className="success-mark"><Icon name="check" size={42}/></div>
    <p className="eyebrow">ENTREGA COMPLETADA</p><h1>¡Buen trabajo,<br/>Matías!</h1>
    <p>El pedido #FP-2841 fue entregado correctamente.</p>
    <div className="success-total"><small>Ganaste en esta entrega</small><strong>$4.850</strong></div>
    <button className="primary-button" onClick={() => go("earnings")}>Ver mis ganancias</button>
    <button className="text-button" onClick={() => go("home")}>Volver al inicio</button>
  </div>;
  return <div className="screen confirmation-screen">
    <header className="simple-header"><button onClick={() => go("active")} aria-label="Volver"><Icon name="arrow"/></button><span>Confirmar entrega</span><i/></header>
    <main>
      <p className="eyebrow">ÚLTIMO PASO</p><h1>Ingresa el código<br/>del cliente</h1>
      <p className="instruction">Pídele al cliente su código de 4 dígitos para confirmar la entrega.</p>
      <div className="code-digits">{[0,1,2,3].map(i => <span className={code[i] ? "filled" : ""} key={i}>{code[i] ? "•" : ""}</span>)}</div>
      <div className="keypad">{["1","2","3","4","5","6","7","8","9","camera","0","delete"].map(key =>
        key === "camera" ? <button key={key} className="key-icon" onClick={() => setSuccess(true)} aria-label="Tomar foto"><Icon name="camera"/></button> :
        key === "delete" ? <button key={key} className="key-icon" onClick={() => press(key)} aria-label="Borrar">⌫</button> :
        <button key={key} onClick={() => press(key)}>{key}</button>
      )}</div>
      <button className="primary-button" disabled={code.length < 4} onClick={() => setSuccess(true)}>Confirmar entrega</button>
      <button className="photo-option" onClick={() => setSuccess(true)}><Icon name="camera" size={19}/><span><strong>¿No tienes el código?</strong><small>Tomar foto de la entrega</small></span></button>
    </main>
  </div>;
}

const deliveries = [
  { time: "14:32", place: "La Picada de Don Tito", area: "Providencia", value: "$4.850" },
  { time: "12:18", place: "Sushi Nori", area: "Ñuñoa", value: "$3.900" },
  { time: "10:46", place: "Café Triciclo", area: "Providencia", value: "$3.250" },
];

function Earnings({ go }: { go: (screen: Screen) => void }) {
  return <div className="screen earnings-screen">
    <header className="top-header"><Logo/><button className="calendar-button">Esta semana</button></header>
    <main>
      <p className="eyebrow">TUS GANANCIAS</p><h1>Vas muy bien,<br/>sigue así.</h1>
      <section className="earning-hero"><span>Hoy</span><strong>$18.450</strong><small>4 entregas completadas</small><div><span>Meta diaria</span><b>$18.450 de $25.000</b></div><i><span/></i></section>
      <div className="week-card"><div><small>ESTA SEMANA</small><strong>$86.700</strong></div><div><small>ENTREGAS</small><strong>21</strong></div><div><small>PROMEDIO</small><strong>$4.129</strong></div></div>
      <div className="list-title"><h2>Entregas de hoy</h2><button>Ver todas</button></div>
      <div className="delivery-list">{deliveries.map((item, i) => <div key={item.time}><span className="delivery-icon"><Icon name={i === 0 ? "bike" : "check"} size={19}/></span><span className="delivery-copy"><small>{item.time} · {item.area}</small><strong>{item.place}</strong></span><b>{item.value}</b></div>)}</div>
    </main>
    <BottomNav screen="earnings" go={go}/>
  </div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const content = screen === "home" ? <Home go={setScreen}/> : screen === "offer" ? <Offer go={setScreen}/> : screen === "active" ? <ActiveOrder go={setScreen}/> : screen === "confirm" ? <Confirmation go={setScreen}/> : <Earnings go={setScreen}/>;
  return <div className="app-shell"><div className="phone"><StatusBar/><div className="app-viewport" key={screen}>{content}</div></div><p className="prototype-note">PROTOTIPO MÓVIL · 390 × 844</p></div>;
}
