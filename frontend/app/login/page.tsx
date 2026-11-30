
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      router.push("/dashboard");
    } catch {
      setError("Username atau password tidak sesuai.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="background-shape shape-one" />
      <div className="background-shape shape-two" />

      <div className="login-container">
        {/* PANEL KIRI */}
        <section className="visual-panel">
          <div className="panel-content">
            <div className="brand">
              <div className="brand-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div>
                <strong>StockCheck</strong>
                <span>Inventory Management</span>
              </div>
            </div>

            <div className="hero">
              <span className="eyebrow">
                INVENTORY CONTROL SYSTEM
              </span>

              <h1>
                Pantau stok.
                <br />
                Kelola barang.
                <br />
                <span>Lebih mudah.</span>
              </h1>

              <p>
                Sistem pemantauan persediaan barang
                yang membantu Anda mengecek stok
                secara cepat, praktis, dan terorganisir.
              </p>
            </div>

            {/* PREVIEW DASHBOARD */}
            <div className="stock-preview">
              <div className="preview-header">
                <div>
                  <span>STOCK OVERVIEW</span>
                  <h3>Ringkasan Persediaan</h3>
                </div>

                <div className="preview-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 19V5m0 14h16M7 15l4-4 3 2 5-6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="stock-cards">
                <div className="stock-card">
                  <div className="stock-card-top">
                    <span>Total Barang</span>
                    <div className="card-icon blue">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path
                          d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                  <strong>Produk</strong>
                  <small>Data persediaan</small>
                </div>

                <div className="stock-card">
                  <div className="stock-card-top">
                    <span>Stok Menipis</span>
                    <div className="card-icon orange">
                      !
                    </div>
                  </div>
                  <strong>Perhatian</strong>
                  <small>Perlu pengecekan</small>
                </div>
              </div>

              <div className="preview-table">
                <div className="table-heading">
                  <span>Daftar Persediaan</span>
                  <span>Status</span>
                </div>

                <div className="table-row">
                  <div className="product-info">
                    <div className="product-symbol">B</div>
                    <div>
                      <strong>Barang</strong>
                      <span>Data produk</span>
                    </div>
                  </div>

                  <span className="status-badge available">
                    Tersedia
                  </span>
                </div>

                <div className="table-row">
                  <div className="product-info">
                    <div className="product-symbol teal">
                      S
                    </div>
                    <div>
                      <strong>Persediaan</strong>
                      <span>Monitoring stok</span>
                    </div>
                  </div>

                  <span className="status-badge warning">
                    Periksa
                  </span>
                </div>
              </div>

              <div className="preview-footer">
                <span className="online-dot" />
                Inventory monitoring system
              </div>
            </div>

            <div className="panel-footer">
              <span>© 2026 StockCheck</span>
              <span>Inventory made simple</span>
            </div>
          </div>
        </section>

        {/* PANEL LOGIN */}
        <section className="form-panel">
          <div className="form-wrapper">
            <div className="mobile-brand">
              <div className="brand-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <strong>StockCheck</strong>
            </div>

            <div className="form-heading">
              <span className="welcome-label">
                SELAMAT DATANG
              </span>

              <h2>Masuk ke sistem</h2>

              <p>
                Silakan masuk untuk melihat dan
                memantau persediaan barang.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="username">
                  Username
                </label>

                <div className="input-wrapper">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="8"
                      r="4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M5 21v-2a7 7 0 0 1 14 0v2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>

                  <input
                    id="username"
                    type="text"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value)
                    }
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="password">
                  Password
                </label>

                <div className="input-wrapper">
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M8 10V7a4 4 0 0 1 8 0v3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="error-message">
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk ke Dashboard
                    <span className="arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="security-note">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <span>
                Sistem pemantauan stok barang
              </span>
            </div>
          </div>

          <div className="form-footer">
            <span>© 2026 StockCheck</span>
            <span>Inventory System</span>
          </div>
        </section>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(
              circle at 10% 10%,
              rgba(59, 130, 246, 0.13),
              transparent 35%
            ),
            #f1f5fb;
          font-family:
            Inter, ui-sans-serif, system-ui,
            -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
          color: #17233c;
        }

        .background-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }

        .shape-one {
          width: 300px;
          height: 300px;
          background: rgba(59, 130, 246, 0.12);
          top: -100px;
          left: -80px;
        }

        .shape-two {
          width: 350px;
          height: 350px;
          background: rgba(20, 184, 166, 0.1);
          bottom: -150px;
          right: -100px;
        }

        .login-container {
          width: 100%;
          max-width: 1120px;
          min-height: 650px;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          background: white;
          border-radius: 26px;
          overflow: hidden;
          position: relative;
          z-index: 1;
          box-shadow:
            0 30px 80px rgba(26, 45, 84, 0.13),
            0 2px 8px rgba(26, 45, 84, 0.04);
          animation: appear 0.6s ease both;
        }

        .visual-panel {
          color: white;
          background:
            radial-gradient(
              circle at 85% 15%,
              rgba(64, 112, 220, 0.4),
              transparent 35%
            ),
            linear-gradient(
              145deg,
              #101d3b,
              #172c57 60%,
              #153d67
            );
          position: relative;
          overflow: hidden;
        }

        .visual-panel::before {
          content: "";
          position: absolute;
          width: 500px;
          height: 500px;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 50%;
          top: -200px;
          right: -250px;
        }

        .panel-content {
          min-height: 650px;
          padding: 40px 44px 28px;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 1;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.15);
          color: #78e0d5;
        }

        .brand-icon svg {
          width: 24px;
          height: 24px;
        }

        .brand strong {
          display: block;
          font-size: 19px;
          letter-spacing: -0.5px;
        }

        .brand span {
          display: block;
          margin-top: 3px;
          font-size: 10px;
          color: #aabbd7;
        }

        .hero {
          margin-top: 48px;
        }

        .eyebrow {
          color: #78e0d5;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .hero h1 {
          margin: 18px 0 15px;
          font-size: clamp(32px, 3.2vw, 42px);
          line-height: 1.2;
          letter-spacing: -1.7px;
          font-weight: 750;
        }

        .hero h1 span {
          color: #78e0d5;
        }

        .hero p {
          max-width: 380px;
          color: #c1cce1;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        .stock-preview {
          margin-top: 30px;
          padding: 20px;
          border-radius: 17px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(10px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
        }

        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }

        .preview-header span {
          font-size: 9px;
          letter-spacing: 1.5px;
          color: #a9bad6;
        }

        .preview-header h3 {
          margin: 6px 0 0;
          font-size: 15px;
          font-weight: 650;
        }

        .preview-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(120,224,213,0.12);
          color: #78e0d5;
        }

        .preview-icon svg {
          width: 20px;
          height: 20px;
        }

        .stock-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .stock-card {
          padding: 13px;
          border-radius: 11px;
          background: rgba(8,20,45,0.35);
        }

        .stock-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 6px;
        }

        .stock-card-top > span {
          font-size: 10px;
          color: #b5c4dc;
        }

        .card-icon {
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 800;
        }

        .card-icon svg {
          width: 16px;
          height: 16px;
        }

        .blue {
          background: rgba(96,165,250,0.15);
          color: #93c5fd;
        }

        .orange {
          background: rgba(251,146,60,0.15);
          color: #fdba74;
        }

        .stock-card strong {
          display: block;
          margin-top: 12px;
          font-size: 16px;
        }

        .stock-card small {
          display: block;
          margin-top: 5px;
          font-size: 9px;
          color: #a9bad6;
        }

        .preview-table {
          margin-top: 15px;
          padding: 13px;
          border-radius: 11px;
          background: rgba(8,20,45,0.28);
        }

        .table-heading {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 10px;
          color: #a9bad6;
        }

        .table-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 10px 0;
          border-top: 1px solid rgba(255,255,255,0.07);
        }

        .product-info {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .product-symbol {
          width: 29px;
          height: 29px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: rgba(96,165,250,0.15);
          color: #93c5fd;
          font-size: 11px;
          font-weight: 700;
        }

        .product-symbol.teal {
          background: rgba(120,224,213,0.12);
          color: #78e0d5;
        }

        .product-info strong {
          display: block;
          font-size: 10px;
        }

        .product-info span {
          display: block;
          margin-top: 3px;
          font-size: 9px;
          color: #a9bad6;
        }

        .status-badge {
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 9px;
          white-space: nowrap;
        }

        .available {
          color: #78e0d5;
          background: rgba(120,224,213,0.12);
        }

        .warning {
          color: #fdba74;
          background: rgba(251,146,60,0.12);
        }

        .preview-footer {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 15px;
          font-size: 9px;
          color: #a9bad6;
        }

        .online-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #78e0d5;
        }

        .panel-footer {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin-top: auto;
          padding-top: 25px;
          font-size: 9px;
          color: #9aacc9;
        }

        .form-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 55px 65px 28px;
          background: white;
        }

        .form-wrapper {
          width: 100%;
          max-width: 360px;
          margin: auto;
        }

        .mobile-brand {
          display: none;
        }

        .welcome-label {
          display: block;
          margin-bottom: 14px;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 2px;
          color: #5279c9;
        }

        .form-heading h2 {
          margin: 0;
          font-size: 30px;
          letter-spacing: -1px;
          color: #17233c;
        }

        .form-heading p {
          margin: 12px 0 34px;
          color: #7b879c;
          font-size: 13px;
          line-height: 1.7;
        }

        .input-group {
          margin-bottom: 22px;
        }

        .input-group label {
          display: block;
          margin-bottom: 9px;
          color: #34415a;
          font-size: 12px;
          font-weight: 650;
        }

        .input-wrapper {
          height: 53px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 15px;
          border: 1px solid #e3e8f0;
          border-radius: 11px;
          background: #fbfcfe;
          transition: all 0.2s ease;
        }

        .input-wrapper:focus-within {
          border-color: #6488d5;
          background: white;
          box-shadow: 0 0 0 4px rgba(89,127,208,0.1);
        }

        .input-wrapper svg {
          width: 19px;
          height: 19px;
          flex-shrink: 0;
          color: #8997ad;
        }

        .input-wrapper input {
          min-width: 0;
          width: 100%;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #17233c;
          font-size: 12px;
        }

        .input-wrapper input::placeholder {
          color: #a5afbf;
        }

        .toggle-password {
          border: none;
          background: transparent;
          color: #6680b6;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 13px;
          margin-bottom: 18px;
          border-radius: 10px;
          background: #fff1f2;
          color: #c2414b;
          font-size: 11px;
        }

        .error-message span {
          display: grid;
          place-items: center;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          background: #fbd5d8;
          font-weight: 800;
        }

        .login-button {
          width: 100%;
          height: 53px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 8px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(110deg, #244b9b, #3567c8);
          color: white;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 9px 20px rgba(45,91,183,0.2);
          transition: all 0.2s ease;
        }

        .login-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 13px 25px rgba(45,91,183,0.28);
        }

        .login-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .arrow {
          font-size: 18px;
          font-weight: 400;
          transition: transform 0.2s ease;
        }

        .login-button:hover .arrow {
          transform: translateX(4px);
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        .security-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-top: 28px;
          color: #9aa5b6;
          font-size: 10px;
        }

        .security-note svg {
          width: 16px;
          height: 16px;
          color: #6d9b91;
        }

        .form-footer {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding-top: 25px;
          font-size: 9px;
          color: #a2adbd;
        }

        @keyframes appear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 950px) {
          .login-page {
            padding: 20px;
          }

          .login-container {
            grid-template-columns: 0.9fr 1.1fr;
          }

          .panel-content {
            padding: 35px 28px 25px;
          }

          .form-panel {
            padding: 45px 35px 25px;
          }

          .hero h1 {
            font-size: 33px;
          }

          .stock-preview {
            padding: 15px;
          }
        }

        @media (max-width: 680px) {
          .login-page {
            padding: 15px;
            align-items: flex-start;
          }

          .login-container {
            display: block;
            min-height: calc(100vh - 30px);
            border-radius: 22px;
          }

          .visual-panel {
            display: none;
          }

          .form-panel {
            min-height: calc(100vh - 30px);
            padding: 30px 25px 22px;
          }

          .form-wrapper {
            max-width: 420px;
          }

          .mobile-brand {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 50px;
            font-size: 18px;
            color: #17233c;
          }

          .mobile-brand .brand-icon {
            background: #edf3ff;
            border-color: #e0eaff;
            color: #3567c8;
          }

          .form-heading h2 {
            font-size: 28px;
          }
        }

        @media (max-width: 380px) {
          .form-panel {
            padding-left: 20px;
            padding-right: 20px;
          }

          .form-heading h2 {
            font-size: 25px;
          }
        }
      `}</style>
    </main>
  );
}
