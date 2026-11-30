'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/api';

type Theme = 'light' | 'dark';
const THEME_KEY = 'stockcheck_theme';

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [theme, setTheme] = useState<Theme>('light');

  /* ---------- Theme handling (sama dengan dashboard) ---------- */
  useEffect(() => {
    const stored = (typeof window !== 'undefined' &&
      localStorage.getItem(THEME_KEY)) as Theme | null;
    if (stored === 'light' || stored === 'dark') {
      setTheme(stored);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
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

  const toggleTheme = () =>
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  /* ---------- Submit ---------- */
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      router.push('/dashboard');
    } catch {
      setError('Username atau password tidak sesuai.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* HEADER — selaras dengan dashboard */}
      <header className="sticky top-0 z-30 bg-linear-to-r from-[#0f2557] via-[#173b8f] to-[#1d4ed8] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-blue-200"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-base">
                  StockCheck
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-blue-100 font-semibold">
                  Login
                </span>
              </div>
              <p className="text-[11px] text-blue-200 leading-none">
                Inventory Control System
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            title={
              theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
            }
            aria-label="Toggle theme"
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1m0 16v1m8.66-13l-.87.5M4.21 18.5l-.87.5M20.66 18.5l-.87-.5M4.21 5.5l-.87-.5M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* MAIN */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* PANEL KIRI — visual, selaras dengan card gradient dashboard */}
          <section className="hidden lg:flex lg:col-span-7 relative overflow-hidden rounded-2xl p-8 bg-linear-to-br from-[#0f2557] via-[#173b8f] to-[#1d4ed8] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 text-white shadow-sm">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />

            <div className="relative z-10 flex flex-col w-full">
              <span className="text-[10px] font-bold tracking-[2px] uppercase text-blue-200">
                Inventory Control System
              </span>

              <h1 className="mt-4 text-3xl xl:text-4xl font-bold leading-tight">
                Pantau stok.
                <br />
                Kelola barang.
                <br />
                <span className="text-emerald-300">Lebih mudah.</span>
              </h1>

              <p className="mt-4 max-w-md text-sm text-blue-100/90 leading-relaxed">
                Sistem pemantauan persediaan barang yang membantu Anda mengecek
                stok secara cepat, praktis, dan terorganisir.
              </p>

              {/* Preview mini — gaya kartu glass, mirip dashboard */}
              <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 backdrop-blur p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-blue-200">
                      Stock Overview
                    </p>
                    <h3 className="text-sm font-bold text-white">
                      Ringkasan Persediaan
                    </h3>
                  </div>
                  <div className="h-9 w-9 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-emerald-300">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 19V5m0 14h16M7 15l4-4 3 2 5-6"
                      />
                    </svg>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-black/20 p-3 border border-white/10">
                    <p className="text-[10px] text-blue-200">
                      Total Barang
                    </p>
                    <p className="mt-2 text-lg font-bold">128</p>
                    <p className="text-[10px] text-blue-200/80">
                      Data persediaan
                    </p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-3 border border-white/10">
                    <p className="text-[10px] text-blue-200">
                      Stok Menipis
                    </p>
                    <p className="mt-2 text-lg font-bold text-amber-300">6</p>
                    <p className="text-[10px] text-blue-200/80">
                      Perlu pengecekan
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-black/20 border border-white/10 p-3">
                  <div className="flex items-center justify-between text-[10px] text-blue-200 mb-2">
                    <span>Daftar Persediaan</span>
                    <span>Status</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-md bg-blue-500/20 text-blue-200 text-[10px] font-bold grid place-items-center">
                        B
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold">
                          Laptop Asus
                        </p>
                        <p className="text-[10px] text-blue-200/80">
                          Data produk
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-400/20 text-emerald-200">
                      Tersedia
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-md bg-teal-400/20 text-teal-200 text-[10px] font-bold grid place-items-center">
                        S
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold">
                          Mouse Logitech
                        </p>
                        <p className="text-[10px] text-blue-200/80">
                          Monitoring stok
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-200">
                      Periksa
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 text-[10px] text-blue-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Inventory monitoring system
                </div>
              </div>

              <div className="mt-auto pt-6 flex items-center justify-between text-[10px] text-blue-200/70">
                <span>© 2026 StockCheck</span>
                <span>Inventory made simple</span>
              </div>
            </div>
          </section>

          {/* PANEL KANAN — form, card putih/gelap konsisten dengan dashboard */}
          <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-col">
            <div className="mx-auto w-full max-w-sm flex-1 flex flex-col justify-center">
              <span className="text-[10px] font-bold tracking-[2px] uppercase text-[#1d4ed8] dark:text-blue-400">
                Selamat Datang
              </span>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                Masuk ke sistem
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Silakan masuk untuk melihat dan memantau persediaan barang.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Username
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 focus-within:border-[#1d4ed8] dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                    <svg
                      className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path
                        strokeLinecap="round"
                        d="M5 21v-2a7 7 0 0 1 14 0v2"
                      />
                    </svg>
                    <input
                      id="username"
                      type="text"
                      placeholder="Masukkan username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      required
                      className="w-full bg-transparent py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-3.5 focus-within:border-[#1d4ed8] dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                    <svg
                      className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path
                        strokeLinecap="round"
                        d="M8 10V7a4 4 0 0 1 8 0v3"
                      />
                    </svg>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                      className="w-full bg-transparent py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[10px] font-bold text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium border bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200">
                    <span className="grid place-items-center h-4 w-4 rounded-full bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-100 font-bold text-[10px]">
                      !
                    </span>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      Masuk ke Dashboard
                      <span aria-hidden>→</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m9 12 2 2 4-4"
                  />
                </svg>
                <span>Sistem pemantauan stok barang</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
              <span>© 2026 StockCheck</span>
              <span>Inventory System</span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}