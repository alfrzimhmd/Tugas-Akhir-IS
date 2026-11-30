'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getMe,
  clearToken,
  getToken,
  Item,
} from '@/lib/api';

interface StockRecord extends Item {
  item_id: number;
  updatedAt: string;
}

interface UserProfile {
  username: string;
  role: string;
}

interface JsonPreviewState {
  method: string;
  endpoint: string;
  status: string;
  timestamp: string;
  payload: unknown;
}

type Theme = 'light' | 'dark';

const STORAGE_IDS_KEY = 'stockcheck_tracked_ids';
const THEME_KEY = 'stockcheck_theme';

export default function DashboardPage() {
  const router = useRouter();

  // Auth & API status
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [apiConnected, setApiConnected] = useState<boolean>(false);

  // Theme
  const [theme, setTheme] = useState<Theme>('light');

  // Inventory records & selection
  const [records, setRecords] = useState<StockRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form states
  const [itemIdInput, setItemIdInput] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('');
  const [stockInput, setStockInput] = useState<string>('');
  const [priceInput, setPriceInput] = useState<string>('');
  const [descriptionInput, setDescriptionInput] = useState<string>('');

  // UI feedback & JSON preview
  const [loadingAction, setLoadingAction] = useState<'GET' | 'POST' | 'PUT' | 'DELETE' | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [jsonPreview, setJsonPreview] = useState<JsonPreviewState>({
    method: 'INIT',
    endpoint: '/me',
    status: '200 OK',
    timestamp: '--:--:--',
    payload: { message: 'Menunggu aktivitas CRUD...' },
  });

  /* ---------------- Theme handling ---------------- */
  useEffect(() => {
    const stored = (typeof window !== 'undefined' && localStorage.getItem(THEME_KEY)) as Theme | null;
    if (stored === 'light' || stored === 'dark') {
      setTheme(stored);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  /* ---------------- Helpers ---------------- */
  const saveTrackedIds = (ids: number[]) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_IDS_KEY, JSON.stringify(Array.from(new Set(ids))));
    }
  };

  const loadTrackedIds = (): number[] => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_IDS_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  };

  const formatRupiah = (value?: number) => {
    if (value === undefined || value === null || Number.isNaN(value)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const updatePreview = (method: string, endpoint: string, status: string, payload: unknown) => {
    setJsonPreview({
      method,
      endpoint,
      status,
      timestamp: new Date().toLocaleTimeString('id-ID'),
      payload,
    });
  };

  /* ---------------- Init dashboard ---------------- */
  const initDashboard = useCallback(async () => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    try {
      const meData = await getMe();
      setUser({
        username: meData.username || 'admin',
        role: meData.role || 'admin',
      });
      setApiConnected(true);
      updatePreview('GET', '/me', '200 OK', meData);

      const savedIds = loadTrackedIds();
      if (savedIds.length > 0) {
        const results = await Promise.allSettled(
          savedIds.map(async (id) => {
            const res = await getItem(id);
            return { id, item: res.item };
          })
        );

        const activeRecords: StockRecord[] = [];
        const validIds: number[] = [];

        results.forEach((result) => {
          if (result.status === 'fulfilled' && result.value.item) {
            validIds.push(result.value.id);
            activeRecords.push({
              item_id: result.value.id,
              ...result.value.item,
              updatedAt: new Date().toLocaleTimeString('id-ID'),
            });
          }
        });

        activeRecords.sort((a, b) => a.item_id - b.item_id);
        setRecords(activeRecords);
        saveTrackedIds(validIds);
      }
    } catch {
      clearToken();
      router.replace('/login');
    } finally {
      setIsInitializing(false);
    }
  }, [router]);

  useEffect(() => {
    initDashboard();
  }, [initDashboard]);

  /* ---------------- Form helpers ---------------- */
  const parseItemId = (): number | null => {
    const parsed = Number(itemIdInput);
    if (!itemIdInput.trim() || Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      setAlert({
        type: 'error',
        message: 'Masukkan ID Barang berupa angka bulat positif (contoh: 1, 2, 101).',
      });
      return null;
    }
    return parsed;
  };

  const buildPayload = (): Item => {
    return {
      name: nameInput.trim() || undefined,
      stock: stockInput.trim() !== '' ? Number(stockInput) : undefined,
      description: descriptionInput.trim() || undefined,
      price: priceInput.trim() !== '' ? Number(priceInput) : undefined,
    };
  };

  const fillFormFromRecord = (record: StockRecord) => {
    setItemIdInput(String(record.item_id));
    setNameInput(record.name ?? '');
    setStockInput(record.stock !== undefined && record.stock !== null ? String(record.stock) : '');
    setPriceInput(record.price !== undefined && record.price !== null ? String(record.price) : '');
    setDescriptionInput(record.description ?? '');
    setSelectedId(record.item_id);
  };

  const resetForm = () => {
    setItemIdInput('');
    setNameInput('');
    setStockInput('');
    setPriceInput('');
    setDescriptionInput('');
    setSelectedId(null);
    setAlert(null);
  };

  /* ---------------- CRUD ---------------- */
  const handleGetById = async (targetId?: number) => {
    const id = targetId ?? parseItemId();
    if (id === null) return;

    setLoadingAction('GET');
    setAlert(null);
    try {
      const response = await getItem(id);
      setApiConnected(true);
      setSelectedId(id);

      const fetchedRecord: StockRecord = {
        item_id: id,
        ...(response.item || {}),
        updatedAt: new Date().toLocaleTimeString('id-ID'),
      };

      setRecords((prev) => {
        const filtered = prev.filter((r) => r.item_id !== id);
        const updated = [...filtered, fetchedRecord].sort((a, b) => a.item_id - b.item_id);
        saveTrackedIds(updated.map((r) => r.item_id));
        return updated;
      });

      fillFormFromRecord(fetchedRecord);
      updatePreview('GET', `/items/${id}`, '200 OK', response);
      setAlert({
        type: 'success',
        message: `Data barang #${id} berhasil diambil dari server FastAPI.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengambil data barang';
      if (msg.toLowerCase().includes('tidak ditemukan')) {
        setRecords((prev) => {
          const updated = prev.filter((r) => r.item_id !== id);
          saveTrackedIds(updated.map((r) => r.item_id));
          return updated;
        });
        if (selectedId === id) setSelectedId(null);
      }
      updatePreview('GET', `/items/${id}`, '404 Not Found', { detail: msg });
      setAlert({ type: 'error', message: `GET #${id}: ${msg}` });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseItemId();
    if (id === null) return;

    if (!nameInput.trim()) {
      setAlert({ type: 'error', message: 'Nama barang wajib diisi sebelum menambah data (POST).' });
      return;
    }

    const payload = buildPayload();
    setLoadingAction('POST');
    setAlert(null);

    try {
      const response = await createItem(id, payload);
      setApiConnected(true);
      setSelectedId(id);

      const newRecord: StockRecord = {
        item_id: id,
        ...(response.item || payload),
        updatedAt: new Date().toLocaleTimeString('id-ID'),
      };

      setRecords((prev) => {
        const filtered = prev.filter((r) => r.item_id !== id);
        const updated = [...filtered, newRecord].sort((a, b) => a.item_id - b.item_id);
        saveTrackedIds(updated.map((r) => r.item_id));
        return updated;
      });

      updatePreview('POST', `/items/${id}`, '200 OK', response);
      setAlert({
        type: 'success',
        message: response.message || `Barang #${id} berhasil ditambahkan.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat item';
      updatePreview('POST', `/items/${id}`, '409 / Error', { detail: msg });
      setAlert({ type: 'error', message: `POST #${id}: ${msg}` });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleUpdate = async () => {
    const id = parseItemId();
    if (id === null) return;

    const payload = buildPayload();
    setLoadingAction('PUT');
    setAlert(null);

    try {
      const response = await updateItem(id, payload);
      setApiConnected(true);
      setSelectedId(id);

      const updatedRecord: StockRecord = {
        item_id: id,
        ...(response.item || payload),
        updatedAt: new Date().toLocaleTimeString('id-ID'),
      };

      setRecords((prev) => {
        const filtered = prev.filter((r) => r.item_id !== id);
        const updated = [...filtered, updatedRecord].sort((a, b) => a.item_id - b.item_id);
        saveTrackedIds(updated.map((r) => r.item_id));
        return updated;
      });

      updatePreview('PUT', `/items/${id}`, '200 OK', response);
      setAlert({
        type: 'success',
        message: response.message || `Barang #${id} berhasil diperbarui.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui item';
      updatePreview('PUT', `/items/${id}`, '404 / Error', { detail: msg });
      setAlert({ type: 'error', message: `PUT #${id}: ${msg}` });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = async (targetId?: number) => {
    const id = targetId ?? parseItemId();
    if (id === null) return;

    setLoadingAction('DELETE');
    setAlert(null);

    try {
      const response = await deleteItem(id);
      setApiConnected(true);

      setRecords((prev) => {
        const updated = prev.filter((r) => r.item_id !== id);
        saveTrackedIds(updated.map((r) => r.item_id));
        return updated;
      });

      if (selectedId === id) setSelectedId(null);

      updatePreview('DELETE', `/items/${id}`, '200 OK', response);
      setAlert({
        type: 'success',
        message: response.message || `Barang #${id} berhasil dihapus.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus item';
      updatePreview('DELETE', `/items/${id}`, '404 / Error', { detail: msg });
      setAlert({ type: 'error', message: `DELETE #${id}: ${msg}` });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleLogout = () => {
    clearToken();
    router.push('/login');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonPreview.payload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      /* ignore */
    }
  };

  /* ---------------- Derived stats ---------------- */
  const totalRecords = records.length;
  const totalStock = records.reduce((acc, item) => acc + (Number(item.stock) || 0), 0);
  const totalAssetValue = records.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (Number(item.stock) || 0),
    0
  );
  const filteredRecords = records.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      String(item.item_id).includes(q) ||
      (item.name ?? '').toLowerCase().includes(q) ||
      (item.description ?? '').toLowerCase().includes(q)
    );
  });

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#1d4ed8] animate-pulse flex items-center justify-center text-white font-bold">
          SC
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Memverifikasi sesi JWT...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-linear-to-r from-[#0f2557] via-[#173b8f] to-[#1d4ed8] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-200" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-base">StockCheck</span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-blue-100 font-semibold">
                  Dashboard
                </span>
              </div>
              <p className="text-[11px] text-blue-200 leading-none">Inventory Control System</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-lg text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              <span className="text-blue-100">User:</span>
              <span className="font-semibold text-white">{user?.username}</span>
              <span className="text-blue-200">({user?.role})</span>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m8.66-13l-.87.5M4.21 18.5l-.87.5M20.66 18.5l-.87-.5M4.21 5.5l-.87-.5M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-red-500/90 border border-white/20 hover:border-red-400 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1d4ed8] dark:text-blue-400">
              Ringkasan Persediaan
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Manajemen Stok Barang</h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Endpoint API:{' '}
            <code className="bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
              /items/&#123;item_id&#125;
            </code>
          </p>
        </div>

        {/* STAT CARDS — gradient & tema gelap */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Record — biru */}
          <div className="group relative overflow-hidden rounded-2xl p-5 shadow-sm border border-blue-200/60 dark:border-blue-900/40 bg-linear-to-br from-blue-500 via-blue-600 to-indigo-600 dark:from-blue-600 dark:via-blue-700 dark:to-indigo-800 text-white transition-transform hover:-translate-y-0.5 hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
                Total Record Barang
              </p>
              <span className="p-2 rounded-lg bg-white/20 text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold">{totalRecords} <span className="text-base font-medium text-blue-100">Item</span></p>
            <p className="mt-1 text-[11px] text-blue-100/90">Data tersinkron di sesi aktif</p>
          </div>

          {/* Card 2: ID Terpilih — ungu */}
          <div className="group relative overflow-hidden rounded-2xl p-5 shadow-sm border border-purple-200/60 dark:border-purple-900/40 bg-linear-to-br from-purple-500 via-violet-600 to-indigo-600 dark:from-purple-600 dark:via-violet-700 dark:to-indigo-800 text-white transition-transform hover:-translate-y-0.5 hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-100">
                ID Barang Terpilih
              </p>
              <span className="p-2 rounded-lg bg-white/20 text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                </svg>
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold">
              {selectedId !== null ? `#${selectedId}` : '—'}
            </p>
            <p className="mt-1 text-[11px] text-purple-100/90">
              {selectedId !== null ? 'Sedang aktif di form & JSON' : 'Pilih baris atau cari ID'}
            </p>
          </div>

          {/* Card 3: Total Nilai — amber */}
          <div className="group relative overflow-hidden rounded-2xl p-5 shadow-sm border border-amber-200/60 dark:border-amber-900/40 bg-linear-to-br from-amber-400 via-orange-500 to-rose-500 dark:from-amber-500 dark:via-orange-600 dark:to-rose-700 text-white transition-transform hover:-translate-y-0.5 hover:shadow-lg">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-100">
                Total Nilai Barang
              </p>
              <span className="p-2 rounded-lg bg-white/20 text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold truncate">{formatRupiah(totalAssetValue)}</p>
            <p className="mt-1 text-[11px] text-amber-100/90">Akumulasi price × stock</p>
          </div>

          {/* Card 4: Status Koneksi — emerald/rose */}
          <div
            className={`group relative overflow-hidden rounded-2xl p-5 shadow-sm border text-white transition-transform hover:-translate-y-0.5 hover:shadow-lg ${
              apiConnected
                ? 'border-emerald-200/60 dark:border-emerald-900/40 bg-linear-to-br from-green-400 via-emerald-500 to-teal-500 dark:from-green-600 dark:via-emerald-700 dark:to-teal-800'
                : 'border-red-200/60 dark:border-red-900/40 bg-linear-to-br from-red-500 via-rose-600 to-pink-600 dark:from-red-600 dark:via-rose-700 dark:to-pink-800'
            }`}
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/90">
                Status Koneksi API
              </p>
              <span className="p-2 rounded-lg bg-white/20 text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${apiConnected ? 'bg-emerald-200' : 'bg-red-200'}`} />
                <span className={`relative inline-flex rounded-full h-3 w-3 ${apiConnected ? 'bg-white' : 'bg-white'}`} />
              </span>
              <p className="text-xl font-bold">{apiConnected ? 'Terhubung' : 'Terputus'}</p>
            </div>
            <p className="mt-1 text-[11px] text-white/90">FastAPI + JWT Bearer Active</p>
          </div>
        </section>

        {/* Alert */}
        {alert && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between ${
              alert.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
                : alert.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200'
                : 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-200'
            }`}
          >
            <span>{alert.message}</span>
            <button
              onClick={() => setAlert(null)}
              className="text-xs underline ml-4 opacity-75 hover:opacity-100 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* FORM & JSON */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Form Pengelolaan Data Barang</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gunakan ID Barang untuk operasi GET, POST, PUT, dan DELETE
                </p>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#1d4ed8] dark:hover:text-blue-400 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors cursor-pointer"
              >
                Reset Form
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ID Barang (<code className="text-[#1d4ed8] dark:text-blue-400">item_id</code>) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      placeholder="Contoh: 1"
                      value={itemIdInput}
                      onChange={(e) => setItemIdInput(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => handleGetById()}
                      disabled={loadingAction !== null}
                      title="Ambil data barang berdasarkan ID (GET /items/{item_id})"
                      className="shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {loadingAction === 'GET' ? '...' : 'GET'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nama Barang (<code className="text-[#1d4ed8] dark:text-blue-400">name</code>)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Laptop Asus ROG"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Jumlah Barang / Stok (<code className="text-[#1d4ed8] dark:text-blue-400">stock</code>)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Contoh: 12"
                    value={stockInput}
                    onChange={(e) => setStockInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Harga Barang (<code className="text-[#1d4ed8] dark:text-blue-400">price</code>)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="Contoh: 15000000"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Deskripsi (<code className="text-[#1d4ed8] dark:text-blue-400">description</code>)
                </label>
                <textarea
                  rows={2}
                  placeholder="Keterangan spesifikasi atau kondisi stok barang..."
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={loadingAction !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {loadingAction === 'POST' ? 'Menyimpan...' : '+ Tambah (POST)'}
                </button>

                <button
                  type="button"
                  onClick={handleUpdate}
                  disabled={loadingAction !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {loadingAction === 'PUT' ? 'Memperbarui...' : 'Update (PUT)'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete()}
                  disabled={loadingAction !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {loadingAction === 'DELETE' ? 'Menghapus...' : 'Hapus (DELETE)'}
                </button>
              </div>
            </form>
          </div>

          {/* JSON Preview */}
          <div className="lg:col-span-5 bg-[#0f172a] text-slate-100 rounded-2xl border border-slate-800 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                  <h2 className="text-sm font-bold text-white">Preview Respons JSON</h2>
                </div>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                >
                  {copiedJson ? 'Tersalin!' : 'Copy JSON'}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {jsonPreview.method}
                </span>
                <code className="text-slate-300">{jsonPreview.endpoint}</code>
                <span className="ml-auto text-slate-400">{jsonPreview.timestamp}</span>
              </div>

              <pre className="mt-3 p-3.5 rounded-xl bg-slate-950/90 border border-slate-800/80 text-xs font-mono text-emerald-300 overflow-x-auto max-h-72 leading-relaxed">
                {JSON.stringify(jsonPreview.payload, null, 2)}
              </pre>
            </div>

            <p className="mt-3 text-[11px] text-slate-400">
              Menampilkan struktur JSON asli dari FastAPI secara real-time setiap kali operasi API dijalankan.
            </p>
          </div>
        </section>

        {/* TABLE */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Tabel Daftar Barang</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik baris atau tombol aksi untuk memeriksa detail JSON, mengedit, maupun menghapus barang
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Cari ID, nama, deskripsi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#1d4ed8] dark:focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Nama Barang</th>
                  <th className="py-3.5 px-4">Stok</th>
                  <th className="py-3.5 px-4">Deskripsi</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4 text-right">Aksi CRUD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-slate-400 dark:text-slate-500 text-xs">
                      Belum ada data barang yang ditampilkan. Tambahkan barang baru menggunakan tombol{' '}
                      <strong className="text-slate-600 dark:text-slate-300">+ Tambah (POST)</strong> atau ambil data yang sudah ada di backend dengan memasukkan ID lalu klik{' '}
                      <strong className="text-slate-600 dark:text-slate-300">GET</strong>.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((item) => {
                    const isSelected = selectedId === item.item_id;
                    return (
                      <tr
                        key={item.item_id}
                        onClick={() => {
                          fillFormFromRecord(item);
                          updatePreview('SELECT', `/items/${item.item_id}`, 'LOCAL / SYNCED', {
                            item_id: item.item_id,
                            item: {
                              name: item.name,
                              stock: item.stock,
                              description: item.description,
                              price: item.price,
                            },
                          });
                        }}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/70 dark:bg-blue-900/20'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-bold text-[#1d4ed8] dark:text-blue-400">#{item.item_id}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                          {item.name || <span className="text-slate-400 dark:text-slate-500 italic">Tanpa nama</span>}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          {item.stock !== undefined && item.stock !== null ? item.stock : '-'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                          {item.description || '-'}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                          {formatRupiah(item.price)}
                        </td>
                        <td
                          className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleGetById(item.item_id)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            GET
                          </button>
                          <button
                            type="button"
                            onClick={() => fillFormFromRecord(item)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.item_id)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}