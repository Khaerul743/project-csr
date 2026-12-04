"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn, ZoomOut, RotateCcw, Move, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ImageCropperModalProps {
  isOpen: boolean;
  file: File | null;
  mode: "logo" | "cover";
  onClose: () => void;
  onConfirm: (croppedFile: File) => void;
}

export function ImageCropperModal({
  isOpen,
  file,
  mode,
  onClose,
  onConfirm,
}: ImageCropperModalProps) {
  const isLogo = mode === "logo";
  const outputWidth = isLogo ? 512 : 1920;
  const outputHeight = isLogo ? 512 : 480;
  const aspectRatio = outputWidth / outputHeight; // 1 for logo, 4 for 1920x480 cover

  const [mounted, setMounted] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imgNaturalSize, setImgNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Load selected file into Object URL
  useEffect(() => {
    if (!isOpen || !file) {
      setImageSrc(null);
      setImgNaturalSize(null);
      imgElementRef.current = null;
      return;
    }

    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const img = new Image();
    img.onload = () => {
      imgElementRef.current = img;
      setImgNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [isOpen, file]);

  // Observe frame dimensions for exact WYSIWYG scaling
  useEffect(() => {
    if (!isOpen) return;
    const el = frameRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ w: rect.width, h: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen]);

  const baseScale =
    imgNaturalSize && frameSize.w > 0 && frameSize.h > 0
      ? Math.max(frameSize.w / imgNaturalSize.w, frameSize.h / imgNaturalSize.h)
      : 1;

  const dispW = imgNaturalSize ? imgNaturalSize.w * baseScale * zoom : 0;
  const dispH = imgNaturalSize ? imgNaturalSize.h * baseScale * zoom : 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    setOffset({
      x: dragStartRef.current.startX + dx,
      y: dragStartRef.current.startY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleReset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handleApplyCrop = async () => {
    const img = imgElementRef.current;
    if (!img || !file || !imgNaturalSize || frameSize.w <= 0) return;

    setIsExporting(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isPng = file.type === "image/png" || file.type === "image/webp";
      if (!isPng) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, outputWidth, outputHeight);
      }

      const drawX = frameSize.w / 2 + offset.x - dispW / 2;
      const drawY = frameSize.h / 2 + offset.y - dispH / 2;
      const ratio = outputWidth / frameSize.w;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        drawX * ratio,
        drawY * ratio,
        dispW * ratio,
        dispH * ratio
      );

      const mimeType = isPng ? "image/png" : "image/jpeg";
      const ext = isPng ? "png" : "jpg";
      const baseName = file.name.replace(/\.[^/.]+$/, "");

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, mimeType, 0.92)
      );
      if (!blob) return;

      const croppedFile = new File([blob], `${baseName}-cropped.${ext}`, {
        type: mimeType,
      });
      onConfirm(croppedFile);
    } finally {
      setIsExporting(false);
    }
  };

  if (!mounted || !isOpen || !file) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#D9E8F9] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D9E8F9] flex items-center justify-between gap-4 bg-[#F8FAFD]">
          <div>
            <h3 id="cropper-modal-title" className="text-base font-extrabold text-[#0A2558]">
              {isLogo ? "Sesuaikan Posisi & Ukuran Logo (1:1)" : "Sesuaikan Posisi & Ukuran Banner (1920 × 480 px)"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Geser gambar untuk mengatur posisi, lalu gunakan slider untuk memperbesar atau memperkecil.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-[#D9E8F9] text-slate-500 hover:text-[#0A2558] hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crop Canvas Area */}
        <div className="p-6 space-y-5">
          <div className="flex justify-center">
            <div
              ref={frameRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ aspectRatio: String(aspectRatio) }}
              className={`relative overflow-hidden select-none touch-none border-2 border-[#1067A9] shadow-inner ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              } ${
                isLogo
                  ? "w-64 sm:w-72 rounded-full bg-slate-100"
                  : "w-full rounded-2xl bg-[#0A2558]"
              }`}
            >
              {/* Checkerboard hint for transparent logos */}
              {isLogo && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-30 pointer-events-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
                  }}
                />
              )}

              {imageSrc && imgNaturalSize && frameSize.w > 0 && (
                <img
                  src={imageSrc}
                  alt="Pratinjau Crop"
                  draggable={false}
                  style={{
                    width: `${dispW}px`,
                    height: `${dispH}px`,
                    left: `${frameSize.w / 2 + offset.x - dispW / 2}px`,
                    top: `${frameSize.h / 2 + offset.y - dispH / 2}px`,
                  }}
                  className="absolute max-w-none pointer-events-none select-none"
                />
              )}

              {/* Subtle drag hint pill */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#0A2558]/75 text-white text-[10px] font-semibold inline-flex items-center gap-1 pointer-events-none backdrop-blur-xs shadow-xs">
                <Move className="w-3 h-3" />
                <span>Geser gambar</span>
              </div>
            </div>
          </div>

          {/* Zoom & Reset Controls */}
          <div className="p-3.5 rounded-2xl bg-[#F8FAFD] border border-[#D9E8F9] flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1 w-full">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                className="w-8 h-8 rounded-lg bg-white border border-[#D9E8F9] text-[#0A2558] hover:bg-blue-50 flex items-center justify-center shrink-0 cursor-pointer"
                title="Perkecil (Zoom Out)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={0.5}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                aria-label="Atur Zoom Gambar"
                className="w-full accent-[#10519B] cursor-pointer"
              />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, +(z + 0.1).toFixed(2)))}
                className="w-8 h-8 rounded-lg bg-white border border-[#D9E8F9] text-[#0A2558] hover:bg-blue-50 flex items-center justify-center shrink-0 cursor-pointer"
                title="Perbesar (Zoom In)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <span className="text-xs font-bold text-[#0A2558] tabular-nums w-12 text-right shrink-0">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#D9E8F9] hover:bg-blue-50 text-xs font-semibold text-[#0A2558] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#D9E8F9] bg-[#F8FAFD] flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 font-medium">
            Hasil akhir: <strong className="text-[#0A2558]">{outputWidth} × {outputHeight} px</strong>
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="h-9 px-4 rounded-xl bg-white border border-[#D9E8F9] text-slate-700 hover:bg-blue-50 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <Button
              type="button"
              size="sm"
              isLoading={isExporting}
              disabled={isExporting || !imgNaturalSize}
              onClick={handleApplyCrop}
              leftIcon={<Check className="w-3.5 h-3.5" />}
              className="h-9 px-4 rounded-xl bg-[#10519B] hover:bg-[#0A2558] text-white text-xs font-bold cursor-pointer"
            >
              Terapkan &amp; Unggah
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
