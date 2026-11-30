'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getMe,
  clearToken,
  Item,
} from '@/lib/api';

interface StockRecord extends Item {
  item_id: number;
}

interface UserProfile {
  username: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();

  // Navigasi Tab Sidebar sesuai referensi PDF Dosen (Dashboard vs Form Isian Data)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'form'>('dashboard');

  // State Autentikasi & Koneksi API
  const [user, setUser] = useState<UserProfile | null>(null);
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [authError, setAuthError] = useState<string | null>(null);

  // State Data Stok Barang
  const [items, setItems] = useState<StockRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // State Form Entri & Edit Data (Halaman 11-12 PDF)
  const [targetIdInput, setTargetIdInput] = useState<string>('');
  const [idRegisteredStatus, setIdRegisteredStatus] = useState<'unknown' | 'registered' | 'unregistered'>('unknown');
  const [nameInput, setNameInput] = useState<string>('');
  const [stokInput, setStokInput] = useState<string>(''); // Field `Umur` pada backend
  const [priceInput, setPriceInput] = useState<string>('');
  const [descInput, setDescInput] = useState<string>('');

  // State Loading & Notifikasi
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Cek sesi JWT & koneksi FastAPI
  const checkConnection = async () => {
    setApiStatus('checking');
    try {
      const profile = await getMe();
      setUser(profile);
      setApiStatus('connected');
      setAuthError(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Belum login';
      setAuthError(message);
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
        const ping = await fetch(`${baseUrl}/`);
        setApiStatus(ping.ok ? 'connected' : 'disconnected');
      } catch {
        setApiStatus('disconnected');
      }
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  // Kosongkan Form
  const handleClearForm = () => {
    setTargetIdInput('');
    setIdRegisteredStatus('unknown');
    setNameInput('');
    setStokInput('');
    setPriceInput('');
    setDescInput('');
  };

  // Muat Data (GET /items/{id}) di Form Entri
  const handleLoadDataGet = async () => {
    const numericId = Number(targetIdInput);
    if (!targetIdInput || isNaN(numericId) || numericId <= 0) {
      showToast('error', 'Masukkan Target ID angka yang valid terlebih dahulu!');
      return;
    }

    setLoading(true);
    try {
      const res = await getItem(numericId);
      if (res.item) {
        setIdRegisteredStatus('registered');
        setNameInput(res.item.name || '');
        setStokInput(res.item.Umur !== undefined ? String(res.item.Umur) : '');
        setPriceInput(res.item.price !== undefined ? String(res.item.price) : '');
        setDescInput(res.item.description || '');

        const fetchedRecord: StockRecord = {
          item_id: res.item_id ?? numericId,
          ...res.item,
        };
        setItems((prev) => {
          const exists = prev.some((i) => i.item_id === fetchedRecord.item_id);
          if (exists) {
            return prev.map((i) => (i.item_id === fetchedRecord.item_id ? fetchedRecord : i));
          }
          return [...prev, fetchedRecord].sort((a, b) => a.item_id - b.item_id);
        });
        setSelectedId(fetchedRecord.item_id);
        showToast('success', `Data ID #${numericId} ditemukan dan dimuat ke form!`);
      }
    } catch {
      setIdRegisteredStatus('unregistered');
      setNameInput('');
      setStokInput('');
      setPriceInput('');
      setDescInput('');
      showToast('error', `ID #${numericId} belum terdaftar di server (siap untuk POST baru).`);
    } finally {
      setLoading(false);
    }
  };

  // Tambah Baru (POST /items/{id})
  const handleCreatePost = async () => {
    const numericId = Number(targetIdInput);
    if (!targetIdInput || isNaN(numericId) || numericId <= 0) {
      showToast('error', 'Target ID wajib diisi dengan angka positif!');
      return;
    }
    if (!nameInput.trim()) {
      showToast('error', 'Nama Barang wajib diisi!');
      return;
    }

    const payload: Item = {
      name: nameInput.trim(),
      Umur: stokInput !== '' ? Number(stokInput) : 0,
      price: priceInput !== '' ? Number(priceInput) : 0,
      description: descInput.trim() || '-',
    };

    setLoading(true);
    try {
      const res = await createItem(numericId, payload);
      const newRecord: StockRecord = { item_id: numericId, ...payload };
      setItems((prev) => {
        const filtered = prev.filter((item) => item.item_id !== numericId);
        return [...filtered, newRecord].sort((a, b) => a.item_id - b.item_id);
      });
      setSelectedId(numericId);
      setIdRegisteredStatus('registered');
      showToast('success', res.message || `Barang #${numericId} berhasil ditambahkan (POST)!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menambah data';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  // Perbarui (PUT /items/{id})
  const handleUpdatePut = async () => {
    const numericId = Number(targetIdInput);
    if (!targetIdInput || isNaN(numericId) || numericId <= 0) {
      showToast('error', 'Target ID wajib diisi!');
      return;
    }

    const payload: Item = {
      name: nameInput.trim() || 'Tanpa Nama',
      Umur: stokInput !== '' ? Number(stokInput) : 0,
      price: priceInput !== '' ? Number(priceInput) : 0,
      description: descInput.trim() || '-',
    };

    setLoading(true);
    try {
      const res = await updateItem(numericId, payload);
      const updatedRecord: StockRecord = { item_id: numericId, ...payload };
      setItems((prev) =>
        prev.map((item) => (item.item_id === numericId ? updatedRecord : item))
      );
      setSelectedId(numericId);
      setIdRegisteredStatus('registered');
      showToast('success', res.message || `Barang #${numericId} berhasil diperbarui (PUT)!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui data';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  // Hapus Data (DELETE /items/{id})
  const handleDelete = async (idToDelete?: number) => {
    const numericId = idToDelete ?? Number(targetIdInput);
    if (!numericId || isNaN(numericId)) {
      showToast('error', 'Pilih atau masukkan Target ID yang akan dihapus!');
      return;
    }

    setLoading(true);
    try {
      const res = await deleteItem(numericId);
      setItems((prev) => prev.filter((item) => item.item_id !== numericId));
      if (selectedId === numericId) setSelectedId(null);
      if (Number(targetIdInput) === numericId) {
        setIdRegisteredStatus('unregistered');
        handleClearForm();
      }
      showToast('success', res.message || `Barang #${numericId} berhasil dihapus (DELETE)!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus data';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  // Tombol "Edit di Form" dari tabel Dashboard
  const handleEditInForm = (record: StockRecord) => {
    setSelectedId(record.item_id);
    setTargetIdInput(String(record.item_id));
    setIdRegisteredStatus('registered');
    setNameInput(record.name || '');
    setStokInput(record.Umur !== undefined ? String(record.Umur) : '');
    setPriceInput(record.price !== undefined ? String(record.price) : '');
    setDescInput(record.description || '');
    setActiveTab('form');
  };

  // Refresh Table (Sinkronisasi ulang semua ID yang tercatat di tabel dengan server)
  const handleRefreshTable = async () => {
    await checkConnection();
    if (items.length === 0) {
      showToast('success', 'Status koneksi diperbarui.');
      return;
    }
    setLoading(true);
    try {
      const refreshed: StockRecord[] = [];
      for (const item of items) {
        try {
          const res = await getItem(item.item_id);
          if (res.item) {
            refreshed.push({ item_id: item.item_id, ...res.item });
          }
        } catch {
          // Jika sudah dihapus di server, tidak dimasukkan lagi
        }
      }
      setItems(refreshed);
      showToast('success', 'Tabel berhasil disinkronkan dengan server FastAPI!');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearToken();
    router.push('/login');
  };

  const selectedItemObj = items.find((i) => i.item_id === selectedId);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-slate-100 font-sans">
      {/* ===== SIDEBAR NAVIGASI (Sesuai Struktur PDF Dosen) ===== */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-lg">
              📦
            </div>
            <div>
              <h1 className="font-bold text-base text-white leading-tight">FastAPI System</h1>
              <p className="text-[11px] text-emerald-400 font-medium">Stock Barang • JWT</p>
            </div>
          </div>

          {/* Menu Navigasi */}
          <nav className="p-4 space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span>📊</span>
                <span>Dashboard</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('form')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'form'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span>📝</span>
                <span>Form Isian Data</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-emerald-400 border border-slate-700">
                {items.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Footer Sidebar: User Info & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          {user ? (
            <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-slate-200">{user.username}</span>
              </div>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                {user.role}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="w-full py-2 px-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium hover:bg-amber-500/25 transition cursor-pointer"
            >
              Belum Login — Masuk
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold transition cursor-pointer"
          >
            Logout / Keluar
          </button>
        </div>
      </aside>

      {/* ===== KONTEN UTAMA ===== */}
      <main className="flex-1 p-5 sm:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Toast Notifikasi */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium flex items-center gap-2.5 ${
              toast.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/95 border-rose-500/50 text-rose-200'
            }`}
          >
            <span>{toast.type === 'success' ? '✅' : '⚠️'}</span>
            <span>{toast.message}</span>
          </div>
        )}

        {/* Alert jika token JWT belum tersedia */}
        {authError && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-amber-200">
              <strong>Mode Belum Terautentikasi:</strong> Operasi <code>POST</code>, <code>PUT</code>, dan <code>DELETE</code> memerlukan token JWT dari halaman Login.
            </p>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400 transition shrink-0 cursor-pointer"
            >
              Ke Halaman Login
            </button>
          </div>
        )}

        {/* =========================================================
            TAB 1: DASHBOARD DATA ITEM (Halaman 10 & 13 PDF Dosen)
           ========================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Header Dashboard */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-white">Dashboard Data Stok Barang</h2>
                <p className="text-sm text-slate-400">
                  Ringkasan dan daftar lengkap data inventaris yang tersimpan di server
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 self-start">
                Integrasi Sistem • UIN Salatiga
              </span>
            </div>

            {/* 3 Kartu Statistik Berwarna (Hijau, Biru, Kuning/Amber sesuai PDF) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Hijau: TOTAL RECORD */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-950/50">
                <p className="text-xs font-bold uppercase tracking-wider opacity-90">TOTAL RECORD</p>
                <p className="text-3xl font-extrabold mt-2">{items.length} Data</p>
                <p className="text-xs opacity-80 mt-1">Barang tercatat pada sesi ini</p>
              </div>

              {/* Biru: SELECTED ID */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-950/50">
                <p className="text-xs font-bold uppercase tracking-wider opacity-90">SELECTED ID</p>
                <p className="text-3xl font-extrabold mt-2">
                  {selectedId !== null ? selectedId : '-'}
                </p>
                <p className="text-xs opacity-80 mt-1">
                  {selectedId !== null ? `Menampilkan JSON ID #${selectedId}` : 'Klik baris tabel untuk memilih'}
                </p>
              </div>

              {/* Kuning/Amber: KONEKSI API */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-950/40">
                <p className="text-xs font-bold uppercase tracking-wider opacity-85">KONEKSI API</p>
                <p className="text-2xl sm:text-3xl font-extrabold mt-2 uppercase">
                  {apiStatus === 'connected'
                    ? 'TERHUBUNG'
                    : apiStatus === 'checking'
                    ? 'MEMERIKSA...'
                    : 'TERPUTUS'}
                </p>
                <p className="text-xs font-medium opacity-80 mt-1">FastAPI Port 8000</p>
              </div>
            </div>

            {/* Tabel DAFTAR DATA */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  DAFTAR DATA BARANG
                </h3>
                <button
                  type="button"
                  onClick={handleRefreshTable}
                  disabled={loading}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer"
                >
                  {loading ? 'Menyegarkan...' : 'Refresh Table'}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-5">ID</th>
                      <th className="py-3.5 px-5">NAMA BARANG</th>
                      <th className="py-3.5 px-5">STOK (UMUR)</th>
                      <th className="py-3.5 px-5">HARGA</th>
                      <th className="py-3.5 px-5">DESKRIPSI</th>
                      <th className="py-3.5 px-5 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-sm">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500">
                          Belum ada data. Klik menu{' '}
                          <button
                            type="button"
                            onClick={() => setActiveTab('form')}
                            className="text-emerald-400 font-semibold underline cursor-pointer"
                          >
                            Form Isian Data
                          </button>{' '}
                          untuk menambah atau memuat data berdasarkan ID.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => {
                        const isSelected = selectedId === item.item_id;
                        return (
                          <tr
                            key={item.item_id}
                            onClick={() => setSelectedId(item.item_id)}
                            className={`transition cursor-pointer ${
                              isSelected ? 'bg-amber-500/10' : 'hover:bg-slate-800/50'
                            }`}
                          >
                            <td className="py-3.5 px-5 font-bold text-emerald-400">
                              {item.item_id}
                            </td>
                            <td className="py-3.5 px-5 font-semibold text-white">
                              {item.name || '-'}
                            </td>
                            <td className="py-3.5 px-5 text-slate-300">
                              {item.Umur ?? 0} unit
                            </td>
                            <td className="py-3.5 px-5 text-slate-300">
                              Rp {(item.price ?? 0).toLocaleString('id-ID')}
                            </td>
                            <td className="py-3.5 px-5 text-slate-400">
                              {item.description || '-'}
                            </td>
                            <td
                              className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => handleEditInForm(item)}
                                className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold transition cursor-pointer"
                              >
                                Edit di Form
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* PREVIEW JSON SELECTED ITEM */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  PREVIEW JSON SELECTED ITEM (ID {selectedId !== null ? selectedId : '-'})
                </h3>
                <span className="text-[11px] font-mono text-slate-500">application/json</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 overflow-x-auto">
                {selectedItemObj ? (
                  <pre className="text-xs font-mono text-emerald-300 leading-relaxed">
                    {JSON.stringify(
                      {
                        name: selectedItemObj.name,
                        Umur: selectedItemObj.Umur,
                        price: selectedItemObj.price,
                        description: selectedItemObj.description,
                      },
                      null,
                      2
                    )}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-500 font-mono">Belum ada data terpilih.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 2: FORM ENTRI & EDIT DATA (Halaman 11-12 PDF Dosen)
           ========================================================= */}
        {activeTab === 'form' && (
          <div className="space-y-6">
            {/* Header Form */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-white">Form Entri & Edit Data Barang</h2>
                <p className="text-sm text-slate-400">Kelola Data Stok Barang secara Real-time</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition self-start cursor-pointer"
              >
                ← Kembali ke Dashboard
              </button>
            </div>

            {/* Kotak TARGET ID + Muat Data (GET) + Badge Status ID */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  TARGET ID
                </label>
                {idRegisteredStatus === 'registered' && (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
                    ID Sudah Terdaftar
                  </span>
                )}
                {idRegisteredStatus === 'unregistered' && (
                  <span className="px-2.5 py-1 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                    ID Belum Terdaftar
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="number"
                  min={1}
                  placeholder="Masukkan ID..."
                  value={targetIdInput}
                  onChange={(e) => {
                    setTargetIdInput(e.target.value);
                    setIdRegisteredStatus('unknown');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleLoadDataGet}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-sm transition cursor-pointer shrink-0"
                >
                  Muat Data (GET)
                </button>
              </div>
            </div>

            {/* Kotak Input / Edit Data Item + 3 Tombol Aksi CRUD */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white">Input / Edit Data Item</h3>
                <button
                  type="button"
                  onClick={handleClearForm}
                  className="text-xs font-semibold text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Kosongkan Form
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Nama Barang
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan nama barang..."
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Jumlah Stok (Field: Umur)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Contoh: 25"
                      value={stokInput}
                      onChange={(e) => setStokInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Harga Satuan (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Contoh: 150000"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Deskripsi
                  </label>
                  <input
                    type="text"
                    placeholder="Tambahkan deskripsi barang..."
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 3 Tombol Sejajar: Tambah Baru (POST), Perbarui (PUT), Hapus Data (DELETE) */}
              <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={handleCreatePost}
                  disabled={loading}
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition cursor-pointer disabled:opacity-50"
                >
                  Tambah Baru (POST)
                </button>

                <button
                  type="button"
                  onClick={handleUpdatePut}
                  disabled={loading}
                  className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer disabled:opacity-50"
                >
                  Perbarui (PUT)
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete()}
                  disabled={loading}
                  className="py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm transition cursor-pointer disabled:opacity-50"
                >
                  Hapus Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}