const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

// ===== TOKEN MANAGEMENT =====
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

export function setToken(token: string) {
  localStorage.setItem('access_token', token);
}

export function clearToken() {
  localStorage.removeItem('access_token');
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

// ===== HELPER: HEADERS =====
function authHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

// ===== TYPES =====
export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface Item {
  name?: string;
  stock?: number;       
  description?: string;
  price?: number;
}

export interface ItemResponse {
  message?: string;
  item?: Item;
  item_id?: number;
  deleted_item?: Item;
}

// ===== AUTH =====

export async function login(username: string, password: string) {
  const response = await fetch("http://localhost:8000/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: username,
      password: password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Login gagal");
  }

  // Simpan JWT dari FastAPI
  localStorage.setItem("access_token", data.access_token);

  return data;
}

export async function getMe() {
  const res = await fetch(`${API_URL}/me`, { headers: authHeaders() });
  if (res.status === 401) throw new Error('Sesi habis, silakan login ulang');
  if (!res.ok) throw new Error('Gagal mengambil profil user');
  return res.json();
}

// ===== CRUD ITEMS =====
export async function createItem(itemId: number, item: Item): Promise<ItemResponse> {
  const res = await fetch(`${API_URL}/items/${itemId}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(item),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Gagal membuat item' }));
    throw new Error(err.detail || 'Gagal membuat item');
  }
  return res.json();
}

export async function getItem(itemId: number): Promise<ItemResponse> {
  const res = await fetch(`${API_URL}/items/${itemId}`, {
    method: 'GET',
    headers: authHeaders(),         
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error('Item tidak ditemukan');
    if (res.status === 401) throw new Error('Sesi habis, silakan login ulang');
    throw new Error('Gagal mengambil item');
  }
  return res.json();
}

export async function updateItem(itemId: number, item: Item): Promise<ItemResponse> {
  const res = await fetch(`${API_URL}/items/${itemId}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(item),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Gagal update item' }));
    throw new Error(err.detail || 'Gagal update item');
  }
  return res.json();
}

export async function deleteItem(itemId: number): Promise<ItemResponse> {
  const res = await fetch(`${API_URL}/items/${itemId}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Gagal hapus item' }));
    throw new Error(err.detail || 'Gagal hapus item');
  }
  return res.json();
}