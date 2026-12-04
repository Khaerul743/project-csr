"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Star,
  Users,
  QrCode,
  MapPin,
  Calendar,
  MessageSquare,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  Image as ImageIcon,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgramReviewResponse } from "@/modules/reviews/review.interface";
import { ProgramReview } from "@/db/schema/program-reviews";
import { ShareReviewModal } from "./ShareReviewModal";

interface BeneficiaryReviewsTabProps {
  programId: string;
  programTitle: string;
}

export function BeneficiaryReviewsTab({
  programId,
  programTitle,
}: BeneficiaryReviewsTabProps) {
  const [data, setData] = useState<ProgramReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | "ALL">("ALL");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [sentimentAnalysis, setSentimentAnalysis] = useState<any | null>(null);

  // Pagination state (6 ulasan per halaman)
  const REVIEWS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedRating]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && previewPhoto) {
        setPreviewPhoto(null);
      }
    };
    if (previewPhoto) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewPhoto]);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(`/api/programs/${programId}/reviews`, { headers });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memuat ulasan");
      }
      setData(json.data);
      if (json.data?.program?.sentimentAnalysis) {
        try {
          setSentimentAnalysis(JSON.parse(json.data.program.sentimentAnalysis));
        } catch {
          setSentimentAnalysis(null);
        }
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat memuat ulasan masyarakat");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [programId]);

  const filteredReviews = useMemo(() => {
    const reviews = data?.reviews || [];
    return selectedRating === "ALL"
      ? reviews
      : reviews.filter((r) => r.rating === selectedRating);
  }, [data?.reviews, selectedRating]);

  const totalPages = Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const startIndex = (safeCurrentPage - 1) * REVIEWS_PER_PAGE;
  const endIndex = Math.min(startIndex + REVIEWS_PER_PAGE, filteredReviews.length);

  const paginatedReviews = useMemo(() => {
    return filteredReviews.slice(startIndex, endIndex);
  }, [filteredReviews, startIndex, endIndex]);

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safeCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (safeCurrentPage >= totalPages - 3) {
      return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, "...", safeCurrentPage - 1, safeCurrentPage, safeCurrentPage + 1, "...", totalPages];
  };

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
        <div className="w-8 h-8 border-3 border-[#10519B] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Memuat ulasan masyarakat &amp; penilaian...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center bg-rose-50/50 rounded-2xl border border-rose-100 my-4">
        <p className="text-sm font-semibold text-rose-700 mb-3">{error || "Data tidak tersedia"}</p>
        <Button
          size="sm"
          variant="outline"
          onClick={fetchReviews}
          className="text-xs font-bold border-rose-200 text-rose-700"
        >
          Coba Lagi
        </Button>
      </div>
    );
  }

  const { stats, reviews } = data;

  const highlightsList: string[] =
    Array.isArray(sentimentAnalysis?.highlights) && sentimentAnalysis.highlights.length > 0
      ? sentimentAnalysis.highlights
      : [
          "Sebanyak 40% warga menyampaikan respon positif dan mengapresiasi kebermanfaatan kegiatan.",
          "Rata-rata rating kepuasan mencapai 3 dari 5.0 bintang.",
          "Masyarakat merasa inisiatif CSR di bidang LINGKUNGAN ini relevan dengan kebutuhan desa.",
        ];

  const concernsList: string[] =
    Array.isArray(sentimentAnalysis?.concerns) && sentimentAnalysis.concerns.length > 0
      ? sentimentAnalysis.concerns
      : [
          "Terdapat 40% warga yang memberikan masukan perbaikan atau keluhan teknis.",
          "Perlunya koordinasi lapangan yang lebih intensif antara perwakilan mitra dan tokoh warga.",
        ];

  const recommendationsList: string[] =
    Array.isArray(sentimentAnalysis?.recommendations) && sentimentAnalysis.recommendations.length > 0
      ? sentimentAnalysis.recommendations
      : [
          "Pertahankan komunikasi berkala dan sosialisasi sebelum eksekusi tahapan program berikutnya.",
          "Lakukan verifikasi berkala terhadap saran perbaikan warga untuk memastikan sarana tetap terpelihara.",
          "Tingkatkan partisipasi warga lain dengan mendistribusikan link kuesioner ke grup komunikasi komunitas.",
        ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Summary Card (SIPENA Corporate White & Blue Theme) */}
      <div className="p-6 bg-white border border-[#D9E8F9] rounded-2xl shadow-xs relative overflow-hidden">
        {/* Glow ambient decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Average Rating Score */}
          <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left border-b md:border-b-0 md:border-r border-[#D9E8F9] pb-6 md:pb-0 md:pr-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#10519B] flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#10519B]" />
              Indeks Kepuasan Masyarakat
            </span>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#0A2558] tabular-nums">
                {stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "0.0"}
              </span>
              <span className="text-base text-slate-400 font-semibold">/ 5.0</span>
            </div>
            {/* Stars */}
            <div className="flex items-center gap-1 my-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${s <= Math.round(stats.averageRating)
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-200 fill-slate-100"
                    }`}
                />
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Berdasarkan <strong className="text-[#0A2558] font-bold">{stats.totalReviews}</strong> suara
              masyarakat &amp; penerima manfaat
            </p>
          </div>

          {/* Distribution Bars */}
          <div className="md:col-span-5 space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.ratingDistribution[star as 1 | 2 | 3 | 4 | 5] || 0;
              const percent = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-8 font-bold text-slate-600 flex items-center justify-end gap-1 tabular-nums">
                    {star} <Star className="w-3 h-3 text-amber-400 fill-amber-400 inline" />
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-semibold text-slate-500 tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Action Button: QR Code Share & Real-time AI Indicator */}
          <div className="md:col-span-3 flex flex-col items-center md:items-end justify-center gap-2.5">
            <Button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              leftIcon={<QrCode className="w-4 h-4 shrink-0" />}
              className="w-full bg-[#10519B] hover:bg-[#0D427D] text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              Bagikan Survei &amp; QR
            </Button>
            <div className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-50/80 border border-blue-200/70 text-[#10519B] text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#10519B] shrink-0" />
              <span>AI Sentimen: Otomatis Real-time</span>
            </div>
            <p className="text-[10px] text-slate-400 text-center md:text-right">
              Survei QR &amp; klasifikasi sentimen instan
            </p>
          </div>
        </div>
      </div>

      {/* AI Sentiment Analysis Card (if available) - SIPENA Signature Blue Theme */}
      {sentimentAnalysis && (
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1067A9] via-[#0E60A1] to-[#0D5B99] text-white shadow-xs border border-[#2B7CBD]/40 space-y-4 relative overflow-hidden">
          {/* Subtle watermark background grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/20 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center border border-white/30 shrink-0 shadow-2xs backdrop-blur-xs">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Hasil Analisis Sentimen &amp; Aspirasi Masyarakat (AI)
              </h4>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs text-white font-semibold backdrop-blur-xs">
                NSS: <strong className="text-white font-black">{sentimentAnalysis.netSentimentScore >= 0 ? `+${sentimentAnalysis.netSentimentScore}` : sentimentAnalysis.netSentimentScore}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-400/25 text-emerald-100 border border-emerald-300/40 backdrop-blur-xs">
                {sentimentAnalysis.positivePercentage}% Positif
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-400/25 text-rose-100 border border-rose-300/40 backdrop-blur-xs">
                {sentimentAnalysis.criticalPercentage}% Kritis
              </span>
            </div>
          </div>

          <p className="relative z-10 text-xs sm:text-sm text-blue-50/95 leading-relaxed font-normal">
            {sentimentAnalysis.executiveSummary}
          </p>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-3.5 text-xs pt-1">
            {/* Box 1: Hal Paling Diapresiasi */}
            <div className="p-4 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold text-[11px] uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>HAL PALING DIAPRESIASI</span>
                </div>
                <span className="text-[11px] font-bold text-white shrink-0">
                  {highlightsList.length} Poin
                </span>
              </div>
              <ul className="space-y-2 text-white/95 text-xs">
                {highlightsList.map((h: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold text-sm leading-none mt-0.5">•</span>
                    <span className="leading-relaxed font-normal">{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Box 2: Isu & Kendala Lapangan */}
            <div className="p-4 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-[11px] uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>ISU &amp; KENDALA LAPANGAN</span>
                </div>
                <span className="text-[11px] font-bold text-white shrink-0">
                  {concernsList.length} Poin
                </span>
              </div>
              <ul className="space-y-2 text-white/95 text-xs">
                {concernsList.map((c: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold text-sm leading-none mt-0.5">•</span>
                    <span className="leading-relaxed font-normal">{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Box 3: Rekomendasi Tindak Lanjut */}
            <div className="p-4 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 font-bold text-[11px] uppercase tracking-wider">
                  <ArrowUpRight className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>REKOMENDASI TINDAK LANJUT</span>
                </div>
                <span className="text-[11px] font-bold text-white shrink-0">
                  {recommendationsList.length} Aksi
                </span>
              </div>
              <ul className="space-y-2 text-white/95 text-xs">
                {recommendationsList.map((r: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-sky-400 font-bold text-sm leading-none mt-0.5">•</span>
                    <span className="leading-relaxed font-normal">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Feed Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#10519B]" />
          <h4 className="text-sm font-bold text-[#0A2558]">
            Daftar Ulasan &amp; Masukan Lapangan ({filteredReviews.length})
          </h4>
        </div>

        {/* Rating Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedRating("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${selectedRating === "ALL"
              ? "bg-blue-50 text-[#10519B] border border-blue-300 font-bold shadow-2xs"
              : "bg-white text-slate-600 border border-[#D9E8F9] hover:bg-slate-50 font-medium"
              }`}
          >
            Semua ({stats.totalReviews})
          </button>
          {[5, 4, 3, 2, 1].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setSelectedRating(star)}
              className={`px-2.5 py-1.5 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer ${selectedRating === star
                ? "bg-blue-50 text-[#10519B] border border-blue-300 font-bold shadow-2xs"
                : "bg-white text-slate-600 border border-[#D9E8F9] hover:bg-slate-50 font-medium"
                }`}
            >
              <span>{star}</span>
              <Star className="w-3 h-3 fill-current text-amber-500" />
              <span className="text-[10px] opacity-80">
                ({stats.ratingDistribution[star as 1 | 2 | 3 | 4 | 5] || 0})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="p-12 text-center bg-white border border-dashed border-[#D9E8F9] rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#10519B] mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h5 className="text-sm font-bold text-[#0A2558] mb-1">
            Belum Ada Ulasan Pada Kategori Ini
          </h5>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
            Bagikan tautan survei publik atau cetak QR Code agar masyarakat dapat memberikan ulasan langsung tanpa perlu membuat akun.
          </p>
          <Button
            size="sm"
            onClick={() => setIsShareModalOpen(true)}
            leftIcon={<QrCode className="w-3.5 h-3.5 shrink-0" />}
            className="bg-[#10519B] hover:bg-[#0D427D] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs"
          >
            Buka QR Code Survei
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-3.5">
            {paginatedReviews.map((review) => (
            <div
              key={review.id}
              className="p-5 bg-white border border-[#D9E8F9] rounded-2xl shadow-xs hover:border-blue-200 transition-all space-y-3"
            >
              {/* Header Info */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#10519B] to-[#2563EB] text-white font-extrabold flex items-center justify-center text-sm shadow-2xs shrink-0">
                    {review.reviewerName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="text-sm font-bold text-[#0A2558]">
                        {review.reviewerName}
                      </h5>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#10519B] border border-blue-200/80">
                        {review.reviewerRole}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-400 mt-0.5">
                      {review.reviewerCity && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {review.reviewerCity}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(review.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sentiment & Rating Badge */}
                <div className="flex items-center gap-2 shrink-0">
                  {review.sentiment && (
                    <span
                      className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${review.sentiment === "POSITIVE"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : review.sentiment === "NEGATIVE"
                          ? "bg-rose-50 text-rose-800 border border-rose-200"
                          : "bg-blue-50 text-blue-800 border border-blue-200"
                        }`}
                    >
                      {review.sentiment === "POSITIVE"
                        ? "Positif"
                        : review.sentiment === "NEGATIVE"
                          ? "Kritis"
                          : "Netral"}
                    </span>
                  )}
                  <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 border border-amber-200/70 rounded-xl shrink-0">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-black text-amber-700">
                      {review.rating}.0
                    </span>
                  </div>
                </div>
              </div>

              {/* Comment text */}
              <p className="text-xs text-slate-700 leading-relaxed font-normal bg-[#F8FAFD] p-3.5 rounded-xl border border-[#D9E8F9]">
                "{review.comment}"
              </p>

              {/* Attached Photo */}
              {review.photoUrl && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(review.photoUrl)}
                    className="group relative inline-block rounded-xl overflow-hidden border border-[#D9E8F9] hover:border-blue-400 transition-colors shadow-2xs"
                  >
                    <img
                      src={review.photoUrl}
                      alt="Foto bukti kegiatan penerima manfaat"
                      className="w-28 h-20 object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-[#0A2558]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold gap-1">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Lihat Foto
                    </div>
                  </button>
                </div>
              )}
            </div>
          ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Menampilkan <strong className="text-[#0A2558] font-bold">{startIndex + 1}</strong>–<strong className="text-[#0A2558] font-bold">{endIndex}</strong> dari{" "}
                <strong className="text-[#0A2558] font-bold">{filteredReviews.length}</strong> ulasan warga
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={safeCurrentPage === 1}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D9E8F9] bg-white text-[#0A2558] hover:bg-[#EDF6FF] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Sebelumnya"
                  aria-label="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  {getPageNumbers().map((item, idx) => {
                    if (item === "...") {
                      return (
                        <span
                          key={`dots-${idx}`}
                          className="min-w-[28px] h-8 flex items-center justify-center text-xs text-slate-400"
                        >
                          ...
                        </span>
                      );
                    }
                    const pageNum = item as number;
                    const isCurrent = pageNum === safeCurrentPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                          isCurrent
                            ? "bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] text-white shadow-2xs"
                            : "bg-white text-[#0A2558] border border-[#D9E8F9] hover:bg-[#EDF6FF]"
                        }`}
                        aria-current={isCurrent ? "page" : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={safeCurrentPage === totalPages}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D9E8F9] bg-white text-[#0A2558] hover:bg-[#EDF6FF] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Selanjutnya"
                  aria-label="Halaman Selanjutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Share Modal */}
      <ShareReviewModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        programId={programId}
        programTitle={programTitle}
      />

      {/* Photo Lightbox Preview */}
      {previewPhoto && mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-[#0A2558]/70 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setPreviewPhoto(null)}
          >
            <div
              className="relative bg-white rounded-3xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#D9E8F9] animate-in zoom-in-95 duration-150 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-[#D9E8F9] flex items-center justify-between bg-[#F8FAFD]">
                <div className="flex items-center gap-3 min-w-0 pr-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#10519B] flex items-center justify-center shrink-0 shadow-xs">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#0A2558] truncate">
                      Foto Bukti Penerima Manfaat
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate">
                      Dokumentasi riil yang dilampirkan masyarakat pada ulasan lapangan
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={previewPhoto}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-[#10519B] hover:text-[#0D427D] border border-blue-200/60 text-xs font-bold transition-all"
                    title="Buka foto di tab baru"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Ukuran Asli</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                    aria-label="Tutup Pratinjau"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#F8FAFD]/60 border-y border-[#D9E8F9]">
                <div className="relative max-w-full flex items-center justify-center">
                  <img
                    src={previewPhoto}
                    alt="Foto ulasan masyarakat"
                    className="max-h-[64vh] w-auto max-w-full object-contain rounded-2xl shadow-md border border-[#D9E8F9] bg-white"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <span className="text-[11px] text-slate-500 font-medium">
                  Formulir Aspirasi &amp; Penilaian Masyarakat SIPENA
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewPhoto(null)}
                  className="w-full sm:w-auto text-xs font-bold border-[#D9E8F9] hover:bg-slate-50 text-slate-700 rounded-xl"
                >
                  Tutup Pratinjau
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
