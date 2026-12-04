"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "lg",
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const maxWidthStyles = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
    "2xl": "max-w-3xl",
    "3xl": "max-w-4xl",
    "4xl": "max-w-[1000px]",
    "5xl": "max-w-6xl",
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden flex items-center justify-center p-3 sm:p-6 select-none"
      role="dialog"
      aria-modal="true"
    >
      {/* Fullscreen Backdrop covering navbar, sidebar, and all dashboard elements */}
      <div
        className="fixed inset-0 bg-[#0A2558]/70 backdrop-blur-sm transition-opacity duration-200 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card: Centered horizontally and vertically in viewport */}
      <div
        className={`relative w-full ${maxWidthStyles[maxWidth]} max-h-[85vh] sm:max-h-[90vh] bg-white rounded-2xl sm:rounded-3xl border border-[#DBEAFE] shadow-2xl z-10 flex flex-col overflow-hidden text-left transition-all animate-in zoom-in-95 duration-200 select-text`}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-start justify-between p-5 sm:p-6 pb-4 border-b border-[#DBEAFE]/90 bg-white shrink-0">
          <div className="space-y-1 pr-6">
            {title && (
              <h3 className="text-lg sm:text-xl font-extrabold text-[#0A2558] tracking-tight leading-snug">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-[#0A2558] hover:bg-[#EDF6FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1765F5] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body: Scrolling ONLY occurs in this section */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 overscroll-contain">
          {children}
        </div>

        {/* Sticky Footer */}
        {footer && (
          <div className="sticky bottom-0 z-20 px-5 sm:px-6 py-4 border-t border-[#DBEAFE]/90 bg-[#F8FBFF] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

/**
 * Portal wrapper so custom modal overlays always mount on document.body
 * and cover the full viewport (sidebar, header, and main content) cleanly.
 */
export function ModalPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return createPortal(children, document.body);
}
