"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  AtSign,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Info,
  Loader2,
} from "lucide-react";
import { VerifyEmailCard } from "./verify-email-view";

const INPUT_BASE_CLASS =
  "w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl text-[14px] text-[#181343] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:bg-white focus-visible:border-[#10519B] focus-visible:ring-2 focus-visible:ring-[#10519B]/15 transition-all";

const PASSWORD_INPUT_CLASS =
  "w-full h-11 pl-10 pr-11 bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl text-[14px] text-[#181343] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:bg-white focus-visible:border-[#10519B] focus-visible:ring-2 focus-visible:ring-[#10519B]/15 transition-all";

export function RegisterView() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Status perpindahan halus ke verifikasi email OTP
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.includes("/register")) {
        setIsRegistered(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!fullName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      setErrorMessage("Silakan lengkapi seluruh kolom formulir pendaftaran.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Kata sandi minimal harus terdiri dari 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi tidak cocok. Silakan periksa kembali.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.details && Array.isArray(result.details)) {
          const detailMessages = result.details
            .map((d: { message: string }) => d.message)
            .join(", ");
          setErrorMessage(detailMessages || result.message);
        } else {
          setErrorMessage(
            result.message || "Gagal mendaftarkan akun. Silakan coba lagi."
          );
        }
        return;
      }

      // Transisi halus ke verifikasi email di tengah layar tanpa reload
      setRegisteredEmail(email.trim().toLowerCase());
      setIsRegistered(true);
      if (typeof window !== "undefined") {
        window.history.pushState(
          null,
          "",
          `/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`
        );
      }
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
              id="sipena-hill-back"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#181343" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#1A60B0" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient
              id="sipena-hill-mid"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#1A60B0" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10519B" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient
              id="sipena-wave-stroke"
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
            fill="url(#sipena-hill-back)"
          />
          <path
            d="M0 198C115 162 245 198 365 232C480 264 585 250 700 280H0V198Z"
            fill="url(#sipena-hill-mid)"
          />
          <path
            d="M-20 175C120 112 255 152 380 202C500 248 600 232 710 268"
            stroke="url(#sipena-wave-stroke)"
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

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-4 relative z-10 flex flex-col lg:flex-row items-center justify-center">
        {/* Kolom Kiri: Identitas Brand & Headline SIPENA (Fade Out & Collapse Terkoordinasi) */}
        <div
          className={`shrink-0 transition-all duration-[530ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isRegistered
            ? "max-h-0 lg:max-h-none lg:w-0 overflow-hidden pointer-events-none mr-0 mb-0"
            : "max-h-[800px] lg:max-h-none w-full lg:w-[420px] mr-0 lg:mr-10 xl:mr-14 mb-6 lg:mb-0"
            }`}
          style={{
            transitionDelay: isRegistered ? "120ms" : "0ms",
            willChange: isRegistered ? "width, margin-right, max-height" : "auto",
          }}
          aria-hidden={isRegistered}
        >
          {/* Inner wrapper: persis posisinya dengan login (lg:-mt-6), transisi hanya aktif saat isRegistered */}
          <div
            className={`w-full lg:w-[420px] shrink-0 flex flex-col items-start lg:-mt-4 ${isRegistered
              ? "transition-[opacity,transform] duration-[240ms] ease-out opacity-0 -translate-x-3 pointer-events-none"
              : "opacity-100 translate-x-0"
              }`}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#47464F] hover:text-[#181343] transition-colors mb-4 rounded-lg py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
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
              className="mt-4 text-3xl sm:text-4xl lg:text-[38px] xl:text-[42px] font-extrabold tracking-tight leading-[1.18] text-[#181343]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Kolaborasi CSR
              <br />
              Lebih Terarah
              <br />
              Bersama <span className="text-[#10519B]">SIPENA</span>
            </h1>

            <p className="mt-3 max-w-[430px] text-[15px] leading-[1.6] text-[#47464F]">
              Platform kolaborasi CSR yang menghubungkan perusahaan, yayasan/NGO,
              dan masyarakat untuk menciptakan dampak sosial nyata.
            </p>
          </div>
        </div>

        {/* Kolom Kanan: Panel Tunggal (Single Panel Shell) Bergeser Mulus ke Tengah Layar */}
        <div
          className={`w-full shrink-0 flex justify-center transition-all duration-[530ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isRegistered ? "max-w-[480px]" : "max-w-[500px]"
            }`}
          style={{
            transitionDelay: isRegistered ? "120ms" : "0ms",
          }}
        >
          <div
            className="w-full bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_20px_50px_-15px_rgba(24,19,67,0.08)] p-5 sm:p-7 lg:py-6 lg:px-8 relative overflow-hidden transition-[min-height] duration-[530ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              minHeight: isRegistered ? "470px" : "auto",
            }}
          >
            {/* View 1: Formulir Registrasi Akun (Crossfade Out: Opacity 1 -> 0, Vertikal 0 -> -8px, Durasi 180ms, Delay 80ms) */}
            <div
              className={`transition-all duration-[180ms] ease-out motion-reduce:transition-none ${isRegistered
                ? "opacity-0 -translate-y-2 pointer-events-none absolute inset-0 p-5 sm:p-7 lg:py-6 lg:px-8 invisible"
                : "opacity-100 translate-y-0 relative"
                }`}
              style={{
                transitionDelay: isRegistered ? "80ms" : "0ms",
              }}
              aria-hidden={isRegistered}
            >
              <div>
                <h2
                  className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#181343] leading-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Daftar Akun SIPENA
                </h2>
                <p className="mt-1 text-sm text-[#47464F]">
                  Buat akun untuk mulai berkolaborasi di SIPENA.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-[13px] font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-[#10519B] text-[13px] font-medium"
                >
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#10519B]" />
                  <span>{infoMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
                {/* Nama Lengkap */}
                <div>
                  <label
                    htmlFor="register-fullname"
                    className="block text-[13px] font-semibold text-[#181343] mb-1"
                  >
                    Nama Lengkap <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <User
                      aria-hidden="true"
                      className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                    />
                    <input
                      id="register-fullname"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      required
                      className={INPUT_BASE_CLASS}
                    />
                  </div>
                </div>

                {/* Nama Pengguna */}
                <div>
                  <label
                    htmlFor="register-username"
                    className="block text-[13px] font-semibold text-[#181343] mb-1"
                  >
                    Nama Pengguna <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <AtSign
                      aria-hidden="true"
                      className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                    />
                    <input
                      id="register-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan nama pengguna"
                      required
                      className={INPUT_BASE_CLASS}
                    />
                  </div>
                </div>

                {/* Email Pribadi */}
                <div>
                  <label
                    htmlFor="register-email"
                    className="block text-[13px] font-semibold text-[#181343] mb-1"
                  >
                    Email Pribadi <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Mail
                      aria-hidden="true"
                      className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                    />
                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Masukkan email pribadi"
                      required
                      className={INPUT_BASE_CLASS}
                    />
                  </div>
                </div>

                {/* Kata Sandi & Konfirmasi Kata Sandi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="register-password"
                      className="block text-[13px] font-semibold text-[#181343] mb-1"
                    >
                      Kata Sandi <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        aria-hidden="true"
                        className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                      />
                      <input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Buat kata sandi"
                        minLength={6}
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
                        className="absolute right-1.5 inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-[#64748B] hover:text-[#181343] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="register-confirm-password"
                      className="block text-[13px] font-semibold text-[#181343] mb-1"
                    >
                      Konfirmasi Kata Sandi <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        aria-hidden="true"
                        className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none"
                      />
                      <input
                        id="register-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi kata sandi"
                        minLength={6}
                        required
                        className={PASSWORD_INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Sembunyikan konfirmasi kata sandi"
                            : "Tampilkan konfirmasi kata sandi"
                        }
                        className="absolute right-1.5 inline-flex items-center justify-center min-w-[36px] min-h-[36px] text-[#64748B] hover:text-[#181343] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tombol Utama Daftar Akun */}
                <div className="pt-1.5">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-[14.5px] shadow-md shadow-[#10519B]/25 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] focus-visible:ring-offset-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memproses Pendaftaran...</span>
                      </>
                    ) : (
                      <span>Daftar Akun</span>
                    )}
                  </button>
                </div>

                {/* Tautan Login */}
                <div className="pt-1.5 text-center">
                  <p className="text-[13px] text-[#47464F]">
                    Sudah memiliki akun?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-[#10519B] hover:text-[#073E8A] hover:underline rounded px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]"
                    >
                      Masuk ke Akun
                    </Link>
                  </p>
                </div>
              </form>
            </div>

            {/* View 2: Verifikasi Email OTP (Staggered Reveal 6 Elemen) */}
            {isRegistered && (
              <div className="relative">
                <VerifyEmailCard
                  bare
                  animateIn
                  initialEmail={registeredEmail}
                  onBackToRegister={() => {
                    setIsRegistered(false);
                    if (typeof window !== "undefined") {
                      window.history.pushState(null, "", "/register");
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
