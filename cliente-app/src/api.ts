// Conexion con la API FastAPI de FoodPlease.
// La URL se configura con VITE_API_URL (en local: http://localhost:8000).
export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

export type Category = { id: number; name: string }
export type Product = { id: number; name: string; description: string; price: number; available: boolean; category_id: number }
export type User = { id: number; name: string; email: string; phone: string; is_staff: boolean }
export type OrderItem = { product_id: number; name: string; unit_price: number; quantity: number }
export type Order = {
  id: number; status: string; address: string; note: string
  subtotal: number; delivery_fee: number; service_fee: number; total: number
  delivery_code: string; rating: number | null; created_at: string; items: OrderItem[]
}
export type LocalOrder = Order & { customer_name: string }

const TOKEN_KEY = 'foodplease_token'

// "Recordarme": con la casilla marcada el token queda en localStorage (sobrevive al cerrar la app);
// sin marcar, en sessionStorage (se borra al cerrar la pestaña o la app).
export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function setToken(token: string | null, remember = true) {
  try {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
  } catch { /* sin almacenamiento */ }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new Error('No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
  }
  if (!res.ok) {
    let detail = 'Ocurrió un error inesperado.'
    try {
      const data = await res.json()
      if (typeof data.detail === 'string') detail = data.detail
      else if (Array.isArray(data.detail)) detail = 'Revisa los datos ingresados.'
    } catch { /* respuesta sin JSON */ }
    throw new Error(detail)
  }
  return res.json() as Promise<T>
}

type Auth = { token: string; user: User }

export const api = {
  register: (data: { name: string; email: string; phone: string; password: string }) =>
    request<Auth>('/auth/register', { method: 'POST', body: data }),
  login: (email: string, password: string) =>
    request<Auth>('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request<User>('/auth/me'),
  categories: () => request<Category[]>('/categories'),
  // El cliente solo ve productos disponibles (regla de la S3)
  products: (q = '') => request<Product[]>(`/products?only_available=true&limit=200${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  createOrder: (data: { items: { product_id: number; quantity: number }[]; address: string; note: string }) =>
    request<Order>('/orders', { method: 'POST', body: data }),
  orders: () => request<Order[]>('/orders'),
  order: (id: number) => request<Order>(`/orders/${id}`),
  rateOrder: (id: number, rating: number, comment: string) =>
    request<Order>(`/orders/${id}/rating`, { method: 'POST', body: { rating, comment } }),

  // Panel del local (solo cuentas del personal; la API responde 403 a los clientes)
  localOrders: () => request<LocalOrder[]>('/local/orders'),
  advanceOrder: (id: number, status: string) =>
    request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  allProducts: () => request<Product[]>('/products?limit=200'),
  setAvailability: (id: number, available: boolean) =>
    request<Product>(`/products/${id}/availability`, { method: 'PATCH', body: { available } }),
}
