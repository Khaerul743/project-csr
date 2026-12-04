"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw, X } from "lucide-react";
import { FilledKpiIcon } from "../common/FilledKpiIcons";
import { TableSkeleton, CardGridSkeleton } from "@/components/ui/skeleton";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function AdminModal({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-2xl",
  children,
}: AdminModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-[#0A2558]/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`w-full ${maxWidthClass} bg-white rounded-2xl border border-[#D9E8F9] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] focus:outline-none`}
      >
        <div className="px-5 py-4 border-b border-[#D9E8F9] bg-[#F8FAFD] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base sm:text-lg font-extrabold text-[#0A2558] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A2558] hover:bg-[#F0F6FE] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}

interface AdminLoadingStateProps {
  message?: string;
  variant?: "table" | "cards";
}

export function AdminLoadingState({ message, variant = "table" }: AdminLoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className="space-y-4 animate-in fade-in duration-200">
      {message && (
        <div className="flex items-center gap-2 px-1 text-xs text-slate-500 font-medium">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{message}</span>
        </div>
      )}
      {variant === "cards" ? <CardGridSkeleton count={3} /> : <TableSkeleton rows={5} />}
    </div>
  );
}

interface AdminErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function AdminErrorState({ message, onRetry }: AdminErrorStateProps) {
  return (
    <div
      role="alert"
      className="bg-white rounded-2xl border border-rose-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-700">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#0A2558]">Gagal Memuat Data</h3>
          <p className="text-xs sm:text-sm text-slate-700 mt-0.5">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="px-3.5 py-2 rounded-xl bg-[#10519B] hover:bg-[#0D427D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B] shrink-0 shadow-2xs cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>Muat Ulang</span>
      </button>
    </div>
  );
}

interface AdminEmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AdminEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: AdminEmptyStateProps) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-[#D9E8F9] p-10 text-center space-y-2.5">
      <h3 className="text-sm font-bold text-[#0A2558]">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">{description}</p>
      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="px-3.5 py-2 rounded-xl border border-[#D9E8F9] bg-[#F0F6FE] hover:bg-blue-100/70 text-xs font-bold text-[#10519B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B] shadow-2xs cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

interface AdminPaginationBarProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export function AdminPaginationBar({
  page,
  limit,
  total,
  onPageChange,
}: AdminPaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (total === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
      <p className="text-xs font-medium text-slate-600">
        Halaman <span className="font-bold text-[#0A2558]">{page}</span> dari{" "}
        <span className="font-bold text-[#0A2558]">{totalPages}</span> (Total {total} data)
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
          className="px-3 py-1.5 rounded-xl border border-[#D9E8F9] bg-white hover:bg-[#F0F6FE] disabled:opacity-45 text-xs font-bold text-[#0A2558] hover:text-[#10519B] inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B] shadow-2xs cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
          className="px-3 py-1.5 rounded-xl border border-[#D9E8F9] bg-white hover:bg-[#F0F6FE] disabled:opacity-45 text-xs font-bold text-[#0A2558] hover:text-[#10519B] inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10519B] shadow-2xs cursor-pointer"
        >
          <span>Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface AdminKpiCardProps {
  label: string;
  value: React.ReactNode;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: "emerald" | "blue" | "indigo" | "amber" | "rose" | "slate" | "purple" | "teal";
  valueColor?: string;
  accentColor?: "blue" | "emerald" | "amber" | "teal" | "indigo" | "rose" | "purple";
}

export function AdminKpiCard({
  label,
  value,
  subtitle,
  icon: Icon,
  iconColor,
}: AdminKpiCardProps) {
  const iconColorClass = iconColor
    ? {
        emerald: "text-emerald-300",
        blue: "text-sky-200",
        indigo: "text-indigo-200",
        amber: "text-amber-300",
        rose: "text-rose-300",
        slate: "text-slate-200",
        purple: "text-purple-300",
        teal: "text-cyan-300",
      }[iconColor] || "text-sky-200"
    : "text-sky-200";

  return (
    <div className="group rounded-2xl bg-gradient-to-br from-[#2B80DF] via-[#1B66BE] to-[#104E96] text-white border border-blue-300/35 p-4 sm:p-5 shadow-xs hover:shadow-md hover:shadow-blue-900/20 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-blue-50/95 block">
          {label}
        </span>
        <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-white/25 transition-all">
          <FilledKpiIcon icon={Icon} className={`w-4 h-4 ${iconColorClass}`} />
        </div>
      </div>
      <div className="space-y-0.5">
        <div className="text-xl sm:text-2xl font-black text-white tracking-tight tabular-nums drop-shadow-2xs leading-tight">
          {value}
        </div>
        <span className="text-[11px] text-blue-100/90 font-medium block truncate">
          {subtitle}
        </span>
      </div>
    </div>
  );
}

