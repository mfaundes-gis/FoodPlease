// Estados del pedido y formatos compartidos por la app del cliente y el panel del local.
export const STATUS_FLOW = ["received", "preparing", "ready", "on_the_way", "delivered"];
export const STATUS_LABEL = ["Recibido", "En preparación", "Listo", "En camino", "Entregado"];
export const statusIndex = (status: string) => Math.max(0, STATUS_FLOW.indexOf(status));

export const clp = (n: number) => "$" + n.toLocaleString("es-CL");
// La API entrega la fecha en UTC sin zona; se agrega "Z" para interpretarla bien.
export const toDate = (iso: string) => new Date(iso.endsWith("Z") ? iso : iso + "Z");
export const hhmm = (d: Date) => d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false });
