"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Loader2,
  KeyRound,
  Check,
  Briefcase,
  UserCog,
  Handshake,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

interface DemoAccount {
  role: string;
  email: string;
  password: string;
  icon: LucideIcon;
  iconBoxClass: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "Management Perusahaan",
    email: "budisantoso.mgmt26@gmail.com",
    password: "BudiSantoso26",
    icon: Briefcase,
    iconBoxClass: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
  },
  {
    role: "CSR Admin",
    email: "dimassaputra.csr@gmail.com",
    password: "dimasSaputra2",
    icon: UserCog,
    iconBoxClass: "bg-sky-50 text-[#10519B] border-sky-200/70",
  },
  {
    role: "Partner Admin",
    email: "sitirahmawati.mitra@gmail.com",
    password: "Siti_Rahmawati",
    icon: Handshake,
    iconBoxClass: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
  },
  {
    role: "Super Admin",
    email: "superadmin@sipena.id",
    password: "admin_sipena",
    icon: ShieldCheck,
    iconBoxClass: "bg-amber-50 text-amber-600 border-amber-200/70",
  },
];

const INPUT_BASE_CLASS =
  "w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl text-[14px] text-[#181343] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:bg-white focus-visible:border-[#10519B] focus-visible:ring-2 focus-visible:ring-[#10519B]/15 transition-all";

const PASSWORD_INPUT_CLASS =
  "w-full h-11 pl-10 pr-11 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl text-[14px] text-[#181343] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:bg-white focus-visible:border-[#10519B] focus-visible:ring-2 focus-visible:ring-[#10519B]/15 transition-all";

export function LoginView() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setUnverifiedEmail(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Silakan lengkapi email dan kata sandi Anda.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const msg = result.message || "";
        if (msg.includes("EMAIL_NOT_VERIFIED") || msg.includes("belum diverifikasi")) {
          setUnverifiedEmail(email.trim().toLowerCase());
          setErrorMessage(
            "Akun Anda belum diverifikasi. Silakan masukkan kode OTP yang telah dikirimkan ke email Anda."
          );
          return;
        }
        setErrorMessage(
          result.message || "Gagal masuk ke akun. Silakan coba lagi."
        );
        return;
      }

      // Simpan token ke localStorage & cookie browser
      if (result.data?.accessToken) {
        localStorage.setItem("accessToken", result.data.accessToken);
        localStorage.setItem("user", JSON.stringify(result.data.user));
        document.cookie = `token=${result.data.accessToken}; path=/; max-age=86400; SameSite=Lax`;
      }

      // Navigasi ke halaman dashboard
      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan atau server tidak merespon.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen w-full bg-gradient-to-br from-white via-[#F0F6FC] via-50% to-[#DCEAF8] text-[#181343] relative overflow-y-auto lg:overflow-hidden flex items-center justify-center font-sans select-none">
      {/* Pola titik latar khas landing page SIPENA */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.028] z-0"
        style={{
          backgroundImage:
            "radial-gradient(#10519B 1px, transparent 1px), radial-gradient(#10519B 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          backgroundPosition: "0 0, 16px 16px",
        }}
      />

      {/* Ambient glow biru lembut seragam */}
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#BFDBFE] blur-[110px] opacity-75 pointer-events-none z-0"
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-20 w-[440px] h-[440px] rounded-full bg-[#E0F2FE] blur-[110px] opacity-80 pointer-events-none z-0"
      />

      {/* Aksen garis gelombang halus bernuansa biru pada sudut kiri bawah */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute bottom-0 left-0 w-[620px] xl:w-[700px] pointer-events-none select-none z-0"
      >
        <svg
          viewBox="0 0 700 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto block"
        >
          <defs>
            <linearGradient
              id="sipena-login-hill-back"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#181343" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#1A60B0" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient
              id="sipena-login-hill-mid"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#1A60B0" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10519B" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient
              id="sipena-login-wave-stroke"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#1A60B0" stopOpacity="0.38" />
              <stop offset="55%" stopColor="#10519B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          <path
            d="M0 150C120 90 250 130 375 180C495 228 595 215 700 250V280H0V150Z"
            fill="url(#sipena-login-hill-back)"
          />
          <path
            d="M0 198C115 162 245 198 365 232C480 264 585 250 700 280H0V198Z"
            fill="url(#sipena-login-hill-mid)"
          />
          <path
            d="M-20 175C120 112 255 152 380 202C500 248 600 232 710 268"
            stroke="url(#sipena-login-wave-stroke)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-20 220C115 182 240 218 360 250C475 280 580 266 690 288"
            stroke="#10519B"
            strokeOpacity="0.15"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="148" cy="138" r="5" fill="#1A60B0" fillOpacity="0.4" />
          <circle cx="298" cy="176" r="4" fill="#10519B" fillOpacity="0.3" />
          <circle cx="445" cy="222" r="4.5" fill="#38BDF8" fillOpacity="0.45" />
        </svg>
      </div>

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-6 relative z-10 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-16">
        {/* Kolom Kiri: Identitas Brand & Headline SIPENA */}
        <div className="w-full lg:w-[420px] shrink-0 flex flex-col items-start lg:-mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#47464F] hover:text-[#181343] transition-colors mb-6 rounded-lg py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="flex items-center gap-3">
            <Image
              src="/images/sipena-emblem-clean.png"
              alt="Logo SIPENA"
              width={146}
              height={260}
              className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0"
              priority
            />
            <div className="leading-tight">
              <Image
                src="/images/sipena-wordmark-clean.png"
                alt="SIPENA"
                width={743}
                height={225}
                className="h-[25px] sm:h-[27px] w-auto object-contain object-left"
                priority
              />
              <span className="text-[11px] font-semibold text-[#181343]/60 tracking-wide block mt-1">
                Petakan Kebutuhan, Pantau Perubahan
              </span>
            </div>
          </div>

          <h1
            className="mt-6 text-3xl sm:text-4xl lg:text-[38px] xl:text-[42px] font-extrabold tracking-tight leading-[1.18] text-[#181343]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Pantau & Kelola
            <br />
            Program CSR Anda
            <br />
            Bersama <span className="text-[#10519B]">SIPENA</span>
          </h1>

          <p className="mt-4 max-w-[430px] text-[15px] leading-[1.6] text-[#47464F]">
            Masuk ke akun Anda untuk memantau realisasi kegiatan, meninjau laporan mitra,
            dan memastikan setiap inisiatif sosial berjalan sesuai rencana.
          </p>
        </div>

        {/* Kolom Kanan: Kartu Form Masuk */}
        <div className="w-full max-w-[520px] shrink-0 flex justify-center">
          <div className="w-full bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_20px_50px_-15px_rgba(24,19,67,0.08)] p-6 sm:p-8 lg:p-9">
            <div>
              <h2
                className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#181343] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Masuk ke Akun SIPENA
              </h2>
              <p className="mt-1 text-sm text-[#47464F]">
                Gunakan kredensial akun Anda untuk mengakses dashboard.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex flex-col gap-2 text-rose-800 text-[13px] font-medium"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
                {unverifiedEmail && (
                  <div className="pt-2 border-t border-rose-200/60 flex items-center justify-between">
                    <span className="text-xs text-rose-700">Perlu verifikasi email?</span>
                    <Link
                      href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                      className="text-xs font-bold text-[#10519B] hover:text-[#073E8A] underline cursor-pointer"
                    >
                      Verifikasi Sekarang &rarr;
                    </Link>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-semibold text-[#181343] mb-1.5"
                >
                  Email <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <Mail
                    aria-hidden="true"
                    className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan email terdaftar"
                    required
                    className={INPUT_BASE_CLASS}
                  />
                </div>
              </div>

              {/* Kata Sandi */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-[13px] font-semibold text-[#181343]"
                  >
                    Kata Sandi <span className="text-rose-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        "Silakan hubungi administrator institusi Anda atau tim sekretariat SIPENA di support@sipena.id untuk bantuan pemulihan kata sandi."
                      )
                    }
                    className="text-xs font-semibold text-[#10519B] hover:text-[#073E8A] hover:underline transition-colors cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock
                    aria-hidden="true"
                    className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    required
                    className={PASSWORD_INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-1.5 inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-[#64748B] hover:text-[#181343] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Tombol Masuk ke Akun */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-[14.5px] shadow-md shadow-[#10519B]/25 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] focus-visible:ring-offset-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memverifikasi Akun...</span>
                    </>
                  ) : (
                    <span>Masuk ke Akun</span>
                  )}
                </button>
              </div>

              {/* Tautan Belum Memiliki Akun? Daftar Sekarang */}
              <div className="pt-2 text-center">
                <p className="text-[13px] text-[#47464F]">
                  Belum memiliki akun?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-[#10519B] hover:text-[#073E8A] hover:underline rounded px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]"
                  >
                    Daftar Sekarang
                  </Link>
                </p>
              </div>
            </form>

            {/* Quick Access Akun Demo */}
            <div className="mt-5 pt-4 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#181343]">
                  <KeyRound className="w-3.5 h-3.5 text-[#10519B]" />
                  <span>Akses Cepat Akun Demo</span>
                </div>
                <span className="text-[11px] text-[#64748B]">
                  Klik untuk isi otomatis
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((account) => {
                  const isSelected = email.trim().toLowerCase() === account.email.toLowerCase();
                  const Icon = account.icon;
                  return (
                    <button
                      key={account.email}
                      type="button"
                      onClick={() => {
                        setEmail(account.email);
                        setPassword(account.password);
                        setErrorMessage(null);
                        setUnverifiedEmail(null);
                      }}
                      className={`flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] ${
                        isSelected
                          ? "bg-[#EFF6FF] border-[#10519B]/50 ring-1 ring-[#10519B]/20"
                          : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#93C5FD] hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${account.iconBoxClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-[#181343] truncate">
                          {account.role}
                        </span>
                      </div>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
