"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Clock,
  ShieldCheck,
} from "lucide-react";

export interface VerifyEmailCardProps {
  initialEmail?: string;
  onBackToRegister?: () => void;
  className?: string;
  bare?: boolean;
  animateIn?: boolean;
}

export function VerifyEmailCardContent({
  initialEmail,
  onBackToRegister,
  className = "",
  bare = false,
  animateIn = false,
}: VerifyEmailCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramEmail = initialEmail || searchParams?.get("email") || "";

  const [email, setEmail] = useState(paramEmail);
  const [isEditingEmail, setIsEditingEmail] = useState(!paramEmail);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  // Staggered reveal state for smooth entry
  const [isStaggerRevealed, setIsStaggerRevealed] = useState(!animateIn);

  useEffect(() => {
    if (animateIn) {
      const frame = requestAnimationFrame(() => {
        setIsStaggerRevealed(true);
      });
      return () => cancelAnimationFrame(frame);
    } else {
      setIsStaggerRevealed(true);
    }
  }, [animateIn]);

  // Countdown timer untuk kirim ulang kode (60 detik)
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (paramEmail) {
      setEmail(paramEmail);
      setIsEditingEmail(false);
    }
  }, [paramEmail]);

  // Focus input pertama: jika animateIn, tunggu hingga panel & stagger tiba (~700ms)
  useEffect(() => {
    if (!isEditingEmail && inputRefs.current[0]) {
      const delay = animateIn ? 700 : 50;
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isEditingEmail, animateIn]);

  // Timer cooldown resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleOtpChange = (index: number, value: string) => {
    // Hanya izinkan angka
    const numericValue = value.replace(/\D/g, "");
    if (!numericValue) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    const lastChar = numericValue[numericValue.length - 1];
    const updated = [...otp];
    updated[index] = lastChar;
    setOtp(updated);

    // Auto pindah ke input berikutnya jika ada karakter
    if (index < 5 && lastChar) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const updated = [...otp];
    for (let i = 0; i < 6; i++) {
      updated[i] = pastedData[i] || "";
    }
    setOtp(updated);

    const nextIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const fullOtp = otp.join("");
    if (!email.trim()) {
      setErrorMessage("Silakan masukkan alamat email Anda.");
      setIsEditingEmail(true);
      return;
    }

    if (fullOtp.length !== 6) {
      setErrorMessage("Silakan lengkapi seluruh 6 digit kode OTP.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: fullOtp,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Kode verifikasi tidak sesuai atau telah kedaluwarsa.");
        return;
      }

      setIsVerified(true);

      // Simpan session token jika ada
      if (result.data?.accessToken) {
        localStorage.setItem("accessToken", result.data.accessToken);
        localStorage.setItem("user", JSON.stringify(result.data.user));
        document.cookie = `token=${result.data.accessToken}; path=/; max-age=86400; SameSite=Lax`;
      }

      // Beri jeda sebelum beralih ke dashboard
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 2400);
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan atau server tidak merespon.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || isResending) return;
    if (!email.trim()) {
      setErrorMessage("Alamat email tidak boleh kosong.");
      setIsEditingEmail(true);
      return;
    }

    try {
      setIsResending(true);
      setErrorMessage(null);

      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrorMessage(result.message || "Gagal mengirim ulang kode OTP.");
        return;
      }

      setInfoMessage("Kode OTP baru telah berhasil dikirim ke email Anda.");
      setCountdown(60);
      setCanResend(false);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch {
      setErrorMessage("Gagal mengirim ulang kode. Periksa koneksi internet Anda.");
    } finally {
      setIsResending(false);
    }
  };

  const body = (
    <div className={bare ? className : ""}>
      {/* 1. Tombol Navigasi Kembali & Judul Verifikasi Email Anda + Deskripsi */}
      <div
        className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none ${
          animateIn
            ? isStaggerRevealed
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2 pointer-events-none"
            : "opacity-100 translate-y-0"
        }`}
        style={{
          transitionDelay: animateIn && isStaggerRevealed ? "350ms" : "0ms",
        }}
      >
        <div className="mb-4">
          {onBackToRegister ? (
            <button
              type="button"
              onClick={onBackToRegister}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#47464F] hover:text-[#181343] transition-colors rounded-lg py-1 pr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Formulir Pendaftaran</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#47464F] hover:text-[#181343] transition-colors rounded-lg py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181343]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Halaman Masuk</span>
            </Link>
          )}
        </div>

        <div>
          <h2
            className="text-[24px] sm:text-[26px] font-extrabold tracking-tight text-[#181343] leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Verifikasi Email Anda
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#47464F] leading-relaxed">
            Masukkan 6 digit kode OTP yang kami kirimkan untuk mengonfirmasi kepemilikan akun Anda.
          </p>
        </div>
      </div>

      {/* 2. Informasi Alamat Email Pengguna & Feedback Messages */}
      <div
        className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none ${
          animateIn
            ? isStaggerRevealed
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-2 pointer-events-none"
            : "opacity-100 translate-y-0"
        }`}
        style={{
          transitionDelay: animateIn && isStaggerRevealed ? "395ms" : "0ms",
        }}
      >
        {/* Email Address Container */}
        <div className="mt-4 w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="w-4 h-4 text-[#181343]/70 shrink-0" />
            {isEditingEmail ? (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full text-xs sm:text-[13px] font-semibold text-[#181343] bg-transparent outline-none border-b border-[#181343] py-0.5"
                autoFocus
              />
            ) : (
              <span className="text-xs sm:text-[13px] font-semibold text-[#181343] truncate">
                {email || "Belum ada email yang diisi"}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsEditingEmail(!isEditingEmail)}
            className="text-xs font-semibold text-[#10519B] hover:text-[#073E8A] shrink-0 transition-colors cursor-pointer underline underline-offset-2"
          >
            {isEditingEmail ? "Simpan" : "Ubah"}
          </button>
        </div>

        {/* Feedback messages */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-3.5 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-[13px] font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mt-3.5 p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-[#10519B] text-[13px] font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#10519B]" />
            <span>{infoMessage}</span>
          </div>
        )}
      </div>

      {/* Sukses Verifikasi State (Notifikasi Konfirmasi Gmail Berhasil - Nuansa Biru & Putih) */}
      {isVerified ? (
        <div className="mt-4 p-6 sm:p-7 rounded-3xl bg-white border-2 border-[#BFDBFE] text-center shadow-lg shadow-[#10519B]/8 animate-fade-in relative overflow-hidden">
          {/* Decorative background glow */}
          <div
            aria-hidden="true"
            className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-[#93C5FD]/25 blur-2xl pointer-events-none"
          />

          {/* Badge Konfirmasi Berhasil */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#10519B] text-xs font-bold mb-4">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10519B]" />
            <span>Konfirmasi Email Berhasil • Akun Terverifikasi</span>
          </div>

          {/* Animated checkmark icon */}
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full bg-[#10519B]/15 animate-ping opacity-75" />
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-[#1A60B0] via-[#10519B] to-[#0E60A1] text-white flex items-center justify-center shadow-md shadow-[#10519B]/30">
              <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
            </div>
          </div>

          <h3
            className="text-[20px] sm:text-[22px] font-extrabold text-[#181343] tracking-tight leading-snug"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Alamat Email Berhasil Dikonfirmasi!
          </h3>

          <p className="text-xs sm:text-[13px] text-[#47464F] mt-2 max-w-sm mx-auto leading-relaxed">
            Akun Anda dengan email <strong className="text-[#181343]">{email}</strong> telah aktif dan terverifikasi di SIPENA.
          </p>

          {/* Progress Tracker Mini */}
          <div className="mt-5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-left shadow-2xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Status Alur Onboarding Akun
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#102B58] font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10519B]" />
                  1. Registrasi Akun Pribadi
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#10519B] font-bold">
                  Selesai
                </span>
              </div>
              <div className="flex items-center justify-between text-[#102B58] font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10519B]" />
                  2. Verifikasi Kode OTP Email
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#10519B] font-bold">
                  Selesai
                </span>
              </div>
              <div className="flex items-center justify-between text-[#10519B] font-bold pt-1.5 border-t border-slate-100">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-[#10519B] text-white flex items-center justify-center shrink-0">
                    <Clock className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                  </span>
                  3. Penyiapan Profil Organisasi
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-[#073E8A] font-bold">
                  Tahap Berikutnya
                </span>
              </div>
            </div>
          </div>

          {/* CTA Button to proceed (Compact & Centered) */}
          <div className="mt-4 flex flex-col items-center">
            <button
              type="button"
              onClick={() => {
                router.push("/dashboard");
                router.refresh();
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 h-9 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-xs shadow-sm shadow-[#10519B]/20 transition-all cursor-pointer"
            >
              <span>Lanjut ke Penyiapan Organisasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <Loader2 className="w-3 h-3 text-[#10519B] animate-spin" />
              <span>Mengalihkan otomatis ke ruang penyiapan peran...</span>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5">
          {/* 3. Enam Kotak Input Kode OTP */}
          <div
            className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none ${
              animateIn
                ? isStaggerRevealed
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2 pointer-events-none"
                : "opacity-100 translate-y-0"
            }`}
            style={{
              transitionDelay: animateIn && isStaggerRevealed ? "440ms" : "0ms",
            }}
          >
            <label className="block text-[13px] font-semibold text-[#181343] mb-2.5">
              Kode Verifikasi (6 Digit) <span className="text-rose-600">*</span>
            </label>
            <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  disabled={isLoading}
                  className="w-12 h-12 sm:w-14 sm:h-14 aspect-square text-center text-xl sm:text-2xl font-black font-mono text-[#10519B] bg-[#F8FAFC] border-2 border-[#CBD5E1] hover:border-[#93C5FD] focus:bg-white focus:border-[#10519B] focus:ring-4 focus:ring-[#10519B]/15 rounded-xl sm:rounded-2xl outline-none transition-all shadow-xs disabled:opacity-50"
                  aria-label={`Digit ke ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* 4. Informasi Masa Berlaku OTP */}
          <div
            className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none mt-3.5 flex items-center justify-center gap-1.5 text-xs text-[#64748B] ${
              animateIn
                ? isStaggerRevealed
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2 pointer-events-none"
                : "opacity-100 translate-y-0"
            }`}
            style={{
              transitionDelay: animateIn && isStaggerRevealed ? "485ms" : "0ms",
            }}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Kode OTP berlaku selama 10 menit</span>
          </div>

          {/* 5. Tombol Verifikasi Sekarang */}
          <div
            className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none pt-2 ${
              animateIn
                ? isStaggerRevealed
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2 pointer-events-none"
            : "opacity-100 translate-y-0"
            }`}
            style={{
              transitionDelay: animateIn && isStaggerRevealed ? "530ms" : "0ms",
            }}
          >
            <button
              type="submit"
              disabled={isLoading || otp.join("").length !== 6}
              className="mt-3.5 w-full h-10 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-[13.5px] shadow-sm shadow-[#10519B]/20 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] focus-visible:ring-offset-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi Akun...</span>
                </>
              ) : (
                <span>Verifikasi Sekarang</span>
              )}
            </button>
          </div>

          {/* 6. Kirim Ulang OTP Section & Footer Bantuan */}
          <div
            className={`transition-all duration-[220ms] ease-out motion-reduce:transition-none ${
              animateIn
                ? isStaggerRevealed
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-2 pointer-events-none"
                : "opacity-100 translate-y-0"
            }`}
            style={{
              transitionDelay: animateIn && isStaggerRevealed ? "575ms" : "0ms",
            }}
          >
            <div className="mt-6 pt-5 border-t border-[#F1F5F9] text-center">
              <p className="text-xs text-[#64748B] mb-2">Tidak menerima kode verifikasi di email Anda?</p>
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10519B] hover:text-[#073E8A] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isResending ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengirim kode baru...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Kirim Ulang Kode OTP</span>
                    </>
                  )}
                </button>
              ) : (
                <span className="text-xs font-medium text-[#94A3B8]">
                  Kirim ulang kode dalam <strong className="text-[#47464F]">{countdown}s</strong>
                </span>
              )}
            </div>

            {/* Footer bantuan */}
            <div className="mt-6 text-center">
              <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                Periksa juga folder <span className="font-semibold text-[#64748B]">Spam</span> atau{" "}
                <span className="font-semibold text-[#64748B]">Promosi</span> jika email tidak masuk ke Kotak Masuk.
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );

  if (bare) {
    return body;
  }

  return (
    <div
      className={`w-full max-w-[480px] bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_20px_50px_-15px_rgba(24,19,67,0.08)] p-6 sm:p-8 lg:p-9 ${className}`}
    >
      {body}
    </div>
  );
}

export function VerifyEmailCard(props: VerifyEmailCardProps) {
  return (
    <Suspense
      fallback={
        props.bare ? (
          <div className="w-full h-[400px] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#181343]" />
          </div>
        ) : (
          <div className="w-full max-w-[480px] h-[460px] bg-white rounded-3xl border border-[#E5E7EB] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#181343]" />
          </div>
        )
      }
    >
      <VerifyEmailCardContent {...props} />
    </Suspense>
  );
}

function VerifyEmailPageWrapper() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-white via-[#F0F6FC] via-50% to-[#DCEAF8] text-[#181343] relative overflow-hidden flex items-center justify-center font-sans select-none py-10 px-4">
      {/* Pola titik latar khas SIPENA */}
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
        className="hidden lg:block absolute bottom-0 left-0 w-[580px] pointer-events-none select-none z-0"
      >
        <svg
          viewBox="0 0 700 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto block"
        >
          <defs>
            <linearGradient
              id="sipena-verify-hill-back"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#181343" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#1A60B0" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient
              id="sipena-verify-hill-mid"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#1A60B0" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10519B" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient
              id="sipena-verify-wave-stroke"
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
            fill="url(#sipena-verify-hill-back)"
          />
          <path
            d="M0 198C115 162 245 198 365 232C480 264 585 250 700 280H0V198Z"
            fill="url(#sipena-verify-hill-mid)"
          />
          <path
            d="M-20 175C120 112 255 152 380 202C500 248 600 232 710 268"
            stroke="url(#sipena-verify-wave-stroke)"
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

      <div className="w-full max-w-lg mx-auto relative z-10 flex flex-col items-center">
        {/* SIPENA Logo & Header Centered */}
        <div className="flex items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-3 duration-500">
          <Image
            src="/images/sipena-emblem-clean.png"
            alt="Logo SIPENA"
            width={146}
            height={260}
            className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0"
            priority
          />
          <div className="leading-tight text-left">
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

        {/* Verification Card in Center */}
        <div className="w-full flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <VerifyEmailCard />
        </div>
      </div>
    </div>
  );
}

export function VerifyEmailView() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9F9FB] text-[#181343]">
          <Loader2 className="w-8 h-8 animate-spin text-[#181343]" />
        </div>
      }
    >
      <VerifyEmailPageWrapper />
    </Suspense>
  );
}
