"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { RotateCcw, Upload, PenTool, CheckCircle2 } from "lucide-react";

interface SignaturePadProps {
  onSignatureChange: (file: File | null) => void;
  label?: string;
  required?: boolean;
}

/**
 * Mengunggah file gambar tanda tangan ke endpoint /api/upload (folder "signatures").
 */
export async function uploadSignatureFile(file: File, token: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "signatures");

  const res = await fetch("/api/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const json = await res.json();
  if (!res.ok || !json.data?.url) {
    throw new Error(json.message || "Gagal mengunggah tanda tangan digital");
  }

  return json.data.url as string;
}

export function SignaturePad({
  onSignatureChange,
  label = "Tanda Tangan Digital",
  required = true,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [hasDrawn, setHasDrawn] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(rect.width || 420, 260);
    const height = Math.max(rect.height || 140, 120);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0A2558";
    ctx.lineWidth = 2.2;
  }, []);

  useEffect(() => {
    if (!uploadedPreviewUrl) {
      setupCanvas();
    }
  }, [setupCanvas, uploadedPreviewUrl]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const emitCanvasBlob = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          onSignatureChange(null);
          return;
        }
        const file = new File([blob], `signature-${Date.now()}.png`, {
          type: "image/png",
        });
        onSignatureChange(file);
      },
      "image/png"
    );
  }, [onSignatureChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = "#0A2558";
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !lastPointRef.current) return;

    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    emitCanvasBlob();
  };

  const handleClear = () => {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
      setUploadedPreviewUrl(null);
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setHasDrawn(false);
    onSignatureChange(null);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setUploadedPreviewUrl(URL.createObjectURL(file));
    setHasDrawn(true);
    onSignatureChange(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-[#10519B]" />
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#10519B] bg-blue-50 hover:bg-blue-100/80 border border-blue-200/70 transition-colors cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            <span>Unggah Gambar</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!hasDrawn && !uploadedPreviewUrl}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/70 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileSelected}
        className="hidden"
      />

      <div className="relative rounded-xl border-2 border-dashed border-[#CBE7FD] bg-[#F8FBFF] overflow-hidden">
        {uploadedPreviewUrl ? (
          <div className="h-[140px] flex items-center justify-center p-3 bg-white">
            <img
              src={uploadedPreviewUrl}
              alt="Pratinjau tanda tangan"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[140px] block cursor-crosshair touch-none"
          />
        )}

        {!hasDrawn && !uploadedPreviewUrl && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <span className="text-xs font-medium">
              Goreskan tanda tangan Anda di area ini
            </span>
            <span className="text-[10px] text-slate-400/80 mt-0.5">
              Atau klik &ldquo;Unggah Gambar&rdquo; untuk memakai file PNG/JPG
            </span>
          </div>
        )}

        {(hasDrawn || uploadedPreviewUrl) && (
          <div className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Siap Disimpan</span>
          </div>
        )}
      </div>
    </div>
  );
}

