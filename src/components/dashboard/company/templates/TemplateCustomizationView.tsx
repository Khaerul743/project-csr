"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  Trash2,
  Check,
  CheckCircle2,
  AlertCircle,
  Copy,
  FileText,
  Calendar,
  Info,
  MailWarning,
  RefreshCw,
  Eye,
  Save,
  HelpCircle,
  ExternalLink,
  Maximize2,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export type CompanyTemplateCategory =
  | "PARTNER_INVITATION"
  | "INVITATION_OVERDUE";

export interface CompanyTemplateItem {
  id: string;
  companyId: string;
  category: CompanyTemplateCategory;
  title: string;
  content: string;
  isDefault: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TemplateCustomizationViewProps {
  companyName?: string | null;
  picName?: string | null;
  picPosition?: string | null;
}

const PLACEHOLDERS = [
  {
    token: "{{nama_yayasan}}",
    label: "Nama Yayasan",
    shortLabel: "Yayasan",
    description: "Nama organisasi yayasan atau NGO tujuan undangan.",
    sample: "Yayasan Bahari Lestari Indonesia",
  },
  {
    token: "{{nama_perusahaan}}",
    label: "Nama Perusahaan",
    shortLabel: "Perusahaan",
    description: "Nama resmi perusahaan Anda.",
    sample: "PT Samudra Energi Nusantara",
  },
  {
    token: "{{nama_program}}",
    label: "Nama Program",
    shortLabel: "Program",
    description: "Judul inisiatif atau peluang program CSR yang dipilih.",
    sample: "Pesisir Pulih",
  },
  {
    token: "{{bidang_csr}}",
    label: "Bidang CSR",
    shortLabel: "Bidang",
    description: "Kategori bidang fokus program CSR.",
    sample: "Lingkungan & Pemberdayaan Masyarakat",
  },
  {
    token: "{{lokasi_program}}",
    label: "Lokasi Program",
    shortLabel: "Lokasi",
    description: "Kota dan provinsi sasaran program CSR.",
    sample: "Kabupaten Cirebon, Jawa Barat",
  },
  {
    token: "{{batas_respons}}",
    label: "Batas Respons",
    shortLabel: "Batas Respons",
    description: "Tanggal tenggat waktu tanggapan yang ditentukan pada kalender.",
    sample: "7 Desember 2026",
  },
  {
    token: "{{nama_pic}}",
    label: "Nama PIC",
    shortLabel: "Nama PIC",
    description: "Nama akun CSR Admin pengirim undangan.",
    sample: "Alexander",
  },
  {
    token: "{{jabatan_pic}}",
    label: "Jabatan PIC",
    shortLabel: "Jabatan PIC",
    description: "Jabatan pada profil akun pengirim undangan.",
    sample: "CSR Administrator",
  },
];

const STARTER_TEMPLATES_BY_CATEGORY: Record<
  CompanyTemplateCategory,
  Array<{ title: string; content: string }>
> = {
  PARTNER_INVITATION: [
    {
      title: "Undangan Resmi Kolaborasi CSR",
      content: `Yth. Bapak/Ibu Pengurus {{nama_yayasan}},

Salam sejahtera,

Perkenalkan, kami dari {{nama_perusahaan}}. Melalui program Corporate Social Responsibility (CSR), kami berkomitmen untuk mendukung berbagai inisiatif sosial dan lingkungan yang memberikan dampak positif bagi masyarakat.

Sehubungan dengan hal tersebut, kami bermaksud mengundang {{nama_yayasan}} untuk menjalin kolaborasi dalam pelaksanaan program CSR kami yang berjudul "{{nama_program}}", dengan fokus pada bidang {{bidang_csr}} di wilayah {{lokasi_program}}.

Kami melihat bahwa fokus dan pengalaman organisasi Bapak/Ibu memiliki kesesuaian dengan tujuan program tersebut. Oleh karena itu, kami berharap dapat membangun kemitraan yang sinergis dalam mendukung pelaksanaan program dan memberikan manfaat nyata bagi masyarakat.

Untuk informasi lebih lanjut mengenai program, Bapak/Ibu dapat meninjau detail peluang CSR yang kami tawarkan. Apabila tertarik untuk menjajaki kolaborasi ini, kami mengharapkan tanggapan Bapak/Ibu paling lambat pada {{batas_respons}}.

Terima kasih atas perhatian dan kesediaannya. Kami berharap undangan ini dapat menjadi awal dari kolaborasi yang baik dan berkelanjutan bersama {{nama_yayasan}}.

Hormat kami,

{{nama_perusahaan}}
{{nama_pic}}
{{jabatan_pic}}`,
    },
    {
      title: "Undangan Penjajakan Singkat",
      content: `Yth. Pengurus {{nama_yayasan}},

{{nama_perusahaan}} mengundang organisasi Anda untuk berkolaborasi dalam program {{nama_program}} (bidang {{bidang_csr}}) di wilayah {{lokasi_program}}.

Apabila berminat untuk menjajaki sinergi ini, kami mengharapkan tanggapan Bapak/Ibu paling lambat pada {{batas_respons}}.

Salam hangat,

{{nama_perusahaan}}
{{nama_pic}} - {{jabatan_pic}}`,
    },
  ],
  INVITATION_OVERDUE: [
    {
      title: "Pemberitahuan Undangan Melewati Batas Waktu",
      content: `Yth. Bapak/Ibu Pengurus {{nama_yayasan}},

Salam sejahtera,

Kami dari {{nama_perusahaan}} ingin menginformasikan bahwa undangan kolaborasi untuk program CSR "{{nama_program}}" telah melewati batas waktu tanggapan yang ditentukan, yaitu {{batas_respons}}.

Hingga batas waktu tersebut, kami belum menerima tanggapan dari Bapak/Ibu. Dengan demikian, kami memutuskan untuk membatalkan undangan kolaborasi ini.

Kami mohon maaf apabila keputusan ini menimbulkan ketidaknyamanan. Terima kasih atas perhatian dan kesempatan yang telah diberikan. Kami berharap dapat menjalin kerja sama dengan Bapak/Ibu pada kesempatan lainnya.

Hormat kami,

{{nama_perusahaan}}
{{nama_pic}}`,
    },
    {
      title: "Notifikasi Pembatalan Otomatis (Ringkas)",
      content: `Yth. Pengurus {{nama_yayasan}},

Kami dari {{nama_perusahaan}} menginformasikan bahwa undangan kolaborasi untuk program "{{nama_program}}" telah melewati batas waktu tanggapan ({{batas_respons}}) sehingga otomatis dibatalkan.

Kami berharap dapat menjalin kerja sama di kesempatan mendatang.

Hormat kami,
{{nama_perusahaan}}`,
    },
  ],
};

function formatDate(dateStr?: string) {
  if (!dateStr) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return "-";
  }
}

function getLocalDateString(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDaysDifferenceFromToday(dateStr: string): number {
  if (!dateStr) return 7;
  try {
    const target = new Date(`${dateStr}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  } catch {
    return 7;
  }
}

function formatDeadlineIndo(dateStr?: string) {
  if (!dateStr) return "-";
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
}

function formatDeadlineIndoWithDay(dateStr?: string) {
  if (!dateStr) return "-";
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function parseTemplateContent(rawContent: string): {
  cleanContent: string;
  deadlineDays: number;
} {
  if (!rawContent) return { cleanContent: "", deadlineDays: 7 };
  const match = rawContent.match(/<!--\s*DEADLINE_DAYS:(\d+)\s*-->/);
  const deadlineDays = match ? parseInt(match[1], 10) : 7;
  const cleanContent = rawContent
    .replace(/<!--\s*DEADLINE_DAYS:\d+\s*-->/g, "")
    .trim();
  return {
    cleanContent,
    deadlineDays: isNaN(deadlineDays) || deadlineDays < 1 ? 7 : deadlineDays,
  };
}

export function serializeTemplateContent(
  cleanContent: string,
  deadlineDays: number
): string {
  const stripped = cleanContent
    .replace(/<!--\s*DEADLINE_DAYS:\d+\s*-->/g, "")
    .trim();
  const validDays = isNaN(deadlineDays) || deadlineDays < 1 ? 7 : deadlineDays;
  return `${stripped}\n\n<!-- DEADLINE_DAYS:${validDays} -->`;
}

export { DashboardHeaderBackdrop as TemplateHeaderBackdrop } from "../../common/DashboardPageHeader";

export function TemplateCustomizationView({
  companyName,
  picName,
  picPosition,
}: TemplateCustomizationViewProps) {
  const [templates, setTemplates] = useState<CompanyTemplateItem[]>([]);
  const [activeCategory, setActiveCategory] =
    useState<CompanyTemplateCategory>("PARTNER_INVITATION");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const todayDateStr = useMemo(() => getLocalDateString(0), []);

  // Inline Editor states
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editDeadlineDate, setEditDeadlineDate] = useState(() =>
    getLocalDateString(7)
  );
  const [editIsDefault, setEditIsDefault] = useState(false);
  const [isSavingInline, setIsSavingInline] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [highlightVariables, setHighlightVariables] = useState(false);

  // Preview Modal & Tips Guide Modal states
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isTipsModalOpen, setIsTipsModalOpen] = useState(false);

  // Create New Template Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newDeadlineDate, setNewDeadlineDate] = useState(() =>
    getLocalDateString(7)
  );
  const [newIsDefault, setNewIsDefault] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createFormError, setCreateFormError] = useState<string | null>(null);

  // Delete confirmation state
  const [templateToDelete, setTemplateToDelete] =
    useState<CompanyTemplateItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const inlineTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const createTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch("/api/companies/current/templates", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal memuat daftar template");
      }

      const rawList: CompanyTemplateItem[] = Array.isArray(json.data)
        ? json.data
        : [];
      const sanitizedList = rawList.map((t) => ({
        ...t,
        title: t.title.replace(/\s*\(Default\)$/i, "").trim(),
      }));
      setTemplates(sanitizedList);
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal memuat daftar template");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const countsByCategory = useMemo(() => {
    return {
      PARTNER_INVITATION: templates.filter(
        (t) => t.category === "PARTNER_INVITATION"
      ).length,
      INVITATION_OVERDUE: templates.filter(
        (t) => t.category === "INVITATION_OVERDUE"
      ).length,
    };
  }, [templates]);

  const displayedTemplates = useMemo(() => {
    return templates.filter((t) => t.category === activeCategory);
  }, [templates, activeCategory]);

  // Resolve currently active template for selected category
  const activeTemplate = useMemo(() => {
    if (displayedTemplates.length === 0) return null;
    const matched = displayedTemplates.find((t) => t.id === selectedTemplateId);
    if (matched) return matched;
    return displayedTemplates.find((t) => t.isDefault) || displayedTemplates[0];
  }, [displayedTemplates, selectedTemplateId]);

  // Sync inline editor values when activeTemplate changes
  useEffect(() => {
    if (!activeTemplate) {
      setEditTitle("");
      setEditContent("");
      setEditDeadlineDate(getLocalDateString(7));
      setEditIsDefault(false);
      setInlineError(null);
      return;
    }
    const { cleanContent, deadlineDays } = parseTemplateContent(
      activeTemplate.content
    );
    setSelectedTemplateId(activeTemplate.id);
    setEditTitle(activeTemplate.title.replace(/\s*\(Default\)$/i, "").trim());
    setEditContent(cleanContent);
    setEditDeadlineDate(getLocalDateString(deadlineDays));
    setEditIsDefault(activeTemplate.isDefault);
    setInlineError(null);
  }, [activeTemplate?.id, activeTemplate?.updatedAt]);

  const isDirty = useMemo(() => {
    if (!activeTemplate) return false;
    const { cleanContent, deadlineDays } = parseTemplateContent(
      activeTemplate.content
    );
    const currentDays = getDaysDifferenceFromToday(editDeadlineDate);
    return (
      editTitle.trim() !== activeTemplate.title.trim() ||
      editContent.trim() !== cleanContent.trim() ||
      currentDays !== deadlineDays ||
      editIsDefault !== activeTemplate.isDefault
    );
  }, [activeTemplate, editTitle, editContent, editDeadlineDate, editIsDefault]);

  const insertPlaceholderAtCursor = (
    token: string,
    ref: React.RefObject<HTMLTextAreaElement | null>,
    currentValue: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const el = ref.current;
    if (!el) {
      setter(
        (prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${token}`
      );
      return;
    }

    const start = el.selectionStart ?? currentValue.length;
    const end = el.selectionEnd ?? currentValue.length;
    const updated =
      currentValue.substring(0, start) + token + currentValue.substring(end);
    setter(updated);

    setTimeout(() => {
      el.focus();
      const newCursorPos = start + token.length;
      el.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleSaveInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTemplate) return;
    setInlineError(null);

    if (editTitle.trim().length < 3) {
      setInlineError("Judul template minimal 3 karakter.");
      return;
    }
    if (editContent.trim().length < 10) {
      setInlineError("Isi naskah surat minimal 10 karakter.");
      return;
    }

    try {
      setIsSavingInline(true);
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login tidak valid.");

      const days = getDaysDifferenceFromToday(editDeadlineDate);
      const payloadContent = serializeTemplateContent(editContent, days);

      const res = await fetch(
        `/api/companies/current/templates/${activeTemplate.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editTitle.trim(),
            content: payloadContent,
            isDefault: editIsDefault,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.details && Array.isArray(json.details)) {
          throw new Error(json.details.map((d: any) => d.message).join(", "));
        }
        throw new Error(json.message || "Gagal menyimpan perubahan template.");
      }

      setSuccessMessage("Perubahan template berhasil disimpan.");
      await fetchTemplates();
    } catch (err: any) {
      setInlineError(
        err.message || "Terjadi kesalahan saat menyimpan perubahan template."
      );
    } finally {
      setIsSavingInline(false);
    }
  };

  const openCreateModal = (preset?: { title: string; content: string }) => {
    const { cleanContent, deadlineDays } = parseTemplateContent(
      preset?.content || ""
    );
    setNewTitle(preset?.title || "");
    setNewContent(cleanContent);
    setNewDeadlineDate(getLocalDateString(deadlineDays));
    setNewIsDefault(displayedTemplates.length === 0);
    setCreateFormError(null);
    setIsCreateModalOpen(true);
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateFormError(null);

    if (newTitle.trim().length < 3) {
      setCreateFormError("Judul template minimal 3 karakter.");
      return;
    }
    if (newContent.trim().length < 10) {
      setCreateFormError("Isi naskah surat minimal 10 karakter.");
      return;
    }

    try {
      setIsCreating(true);
      const token = localStorage.getItem("accessToken");
      if (!token) throw new Error("Sesi login tidak valid.");

      const days = getDaysDifferenceFromToday(newDeadlineDate);
      const payloadContent = serializeTemplateContent(newContent, days);

      const res = await fetch("/api/companies/current/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: activeCategory,
          title: newTitle.trim(),
          content: payloadContent,
          isDefault: newIsDefault,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.details && Array.isArray(json.details)) {
          throw new Error(json.details.map((d: any) => d.message).join(", "));
        }
        throw new Error(json.message || "Gagal membuat template baru.");
      }

      setIsCreateModalOpen(false);
      if (json.data?.id) {
        setSelectedTemplateId(json.data.id);
      }
      setSuccessMessage("Template baru berhasil ditambahkan.");
      await fetchTemplates();
    } catch (err: any) {
      setCreateFormError(
        err.message || "Terjadi kesalahan saat membuat template."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!templateToDelete) return;
    try {
      setIsDeleting(true);
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const res = await fetch(
        `/api/companies/current/templates/${templateToDelete.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal menghapus template.");
      }

      if (selectedTemplateId === templateToDelete.id) {
        setSelectedTemplateId(null);
      }
      setTemplateToDelete(null);
      setSuccessMessage("Template berhasil dihapus.");
      await fetchTemplates();
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal menghapus template.");
    } finally {
      setIsDeleting(false);
    }
  };

  const resolvedValues = useMemo(() => {
    const computedDeadline = formatDeadlineIndo(editDeadlineDate);
    return {
      nama_yayasan: "Yayasan Bahari Lestari Indonesia",
      nama_mitra: "Yayasan Bahari Lestari Indonesia",
      nama_program: "Pesisir Pulih",
      bidang_csr: "Lingkungan & Pemberdayaan Masyarakat",
      lokasi_program: "Kabupaten Cirebon, Jawa Barat",
      batas_respons: computedDeadline,
      nama_pic: picName?.trim() || "Alexander",
      jabatan_pic: picPosition?.trim() || "CSR Administrator",
      nama_perusahaan: companyName?.trim() || "PT Samudra Energi Nusantara",
    };
  }, [editDeadlineDate, picName, picPosition, companyName]);

  const renderPreviewText = (
    raw: string,
    targetDeadlineDate: string = editDeadlineDate
  ) => {
    const computedDeadline = formatDeadlineIndo(targetDeadlineDate);
    const cleanRaw = raw
      .replace(/<!--\s*DEADLINE_DAYS:\d+\s*-->/g, "")
      .trim();
    return cleanRaw
      .replace(/\{\{nama_yayasan\}\}/gi, "Yayasan Bahari Lestari Indonesia")
      .replace(/\{\{nama_mitra\}\}/gi, "Yayasan Bahari Lestari Indonesia")
      .replace(/\{\{nama_program\}\}/gi, "Pesisir Pulih")
      .replace(/\{\{bidang_csr\}\}/gi, "Lingkungan & Pemberdayaan Masyarakat")
      .replace(/\{\{lokasi_program\}\}/gi, "Kabupaten Cirebon, Jawa Barat")
      .replace(/\{\{batas_respons\}\}/gi, computedDeadline)
      .replace(/\{\{nama_pic\}\}/gi, picName?.trim() || "Alexander")
      .replace(/\{\{jabatan_pic\}\}/gi, picPosition?.trim() || "CSR Administrator")
      .replace(
        /\{\{nama_perusahaan\}\}/gi,
        companyName?.trim() || "PT Samudra Energi Nusantara"
      );
  };

  const renderSimulatedLetterBody = (raw: string) => {
    const cleanRaw = raw
      .replace(/<!--\s*DEADLINE_DAYS:\d+\s*-->/g, "")
      .trim();

    if (!highlightVariables) {
      return renderPreviewText(cleanRaw);
    }

    // When highlightVariables is true, highlight dynamically injected values
    const parts = cleanRaw.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);
    return parts.map((part, index) => {
      if (part.startsWith("{{") && part.endsWith("}}")) {
        const key = part.slice(2, -2).toLowerCase() as keyof typeof resolvedValues;
        const val = resolvedValues[key] || part;
        return (
          <span
            key={index}
            className="inline-block px-1.5 py-0.5 rounded bg-[#EDF6FF] text-[#10519B] border border-[#CBE7FD] font-semibold text-xs tracking-tight"
            title={`Variabel: ${part}`}
          >
            {val}
          </span>
        );
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  const isOverdueCategory = activeCategory === "INVITATION_OVERDUE";
  const starterPresets = STARTER_TEMPLATES_BY_CATEGORY[activeCategory];
  const deadlineDaysDiff = getDaysDifferenceFromToday(editDeadlineDate);

  return (
    <div className="relative space-y-6">
      {/* 1. Page Header (Clean, purposeful, consistent corporate identity) */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-xl sm:text-2xl font-extrabold text-[#0A2558] tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Kustomisasi Template
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Kelola format naskah pesan undangan dan pemberitahuan batas waktu kemitraan secara terstandarisasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-105 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-xs shadow-[#10519B]/20 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] focus-visible:ring-offset-2"
        >
          <Plus aria-hidden="true" className="w-4 h-4" />
          <span>Buat Template Baru</span>
        </button>
      </div>

      {/* 2. Unified Navigation Bar: Category Tabs & Template Selector Pills */}
      <div className="relative z-10 space-y-3">
        {/* Category Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Kategori Template Perusahaan"
          className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "PARTNER_INVITATION"}
            onClick={() => {
              setActiveCategory("PARTNER_INVITATION");
              setSelectedTemplateId(null);
            }}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] ${
              activeCategory === "PARTNER_INVITATION"
                ? "bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] text-white shadow-xs shadow-[#10519B]/20 font-bold"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-[#0A2558]"
            }`}
          >
            <FileText aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Undangan Kolaborasi</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeCategory === "PARTNER_INVITATION"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              {countsByCategory.PARTNER_INVITATION}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "INVITATION_OVERDUE"}
            onClick={() => {
              setActiveCategory("INVITATION_OVERDUE");
              setSelectedTemplateId(null);
            }}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B] ${
              activeCategory === "INVITATION_OVERDUE"
                ? "bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] text-white shadow-xs shadow-[#10519B]/20 font-bold"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-[#0A2558]"
            }`}
          >
            <MailWarning aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Notifikasi Overdue</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeCategory === "INVITATION_OVERDUE"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              {countsByCategory.INVITATION_OVERDUE}
            </span>
          </button>
        </div>

        {/* Template Selector Pills (clean inline selector without giant cards) */}
        {displayedTemplates.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">
              Template:
            </span>
            {displayedTemplates.map((tpl) => {
              const isSelected = activeTemplate?.id === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2 h-8 px-3.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#EDF6FF] border-[#0E60A1] text-[#0A2558] font-bold shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className="max-w-[200px] sm:max-w-xs truncate">
                    {tpl.title.replace(/\s*\(Default\)$/i, "")}
                  </span>
                  {tpl.isDefault && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
                      Default
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Global Alerts */}
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchTemplates}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="h-8 px-3 text-xs font-semibold border-rose-300 text-rose-900 hover:bg-rose-100 shrink-0 cursor-pointer"
          >
            Muat Ulang
          </Button>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"
        >
          <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0 text-emerald-600" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Main Workspace Area */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Memuat workspace template"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 animate-pulse min-h-[480px]">
            <div className="h-8 w-1/3 bg-slate-100 rounded-lg" />
            <div className="h-10 w-full bg-slate-100 rounded-lg" />
            <div className="h-64 w-full bg-slate-100 rounded-lg" />
          </div>
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 animate-pulse min-h-[480px]">
            <div className="h-12 w-full bg-slate-100 rounded-lg" />
            <div className="h-80 w-full bg-slate-100 rounded-lg" />
          </div>
        </div>
      ) : displayedTemplates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-6">
          <div className="max-w-md mx-auto space-y-2">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-3">
              <FileText aria-hidden="true" className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-[#0A2558]">
              {isOverdueCategory
                ? "Belum Ada Template Notifikasi Overdue"
                : "Belum Ada Template Undangan"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {isOverdueCategory
                ? "Buat naskah notifikasi yang akan otomatis dikirimkan bila undangan kolaborasi melewati batas tenggat respons."
                : "Buat naskah undangan agar saat mengundang mitra pelaksana, pesan resmi dapat langsung dipilih dalam satu klik."}
            </p>
          </div>

          {/* Starter Presets */}
          <div className="max-w-2xl mx-auto text-left space-y-3 pt-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
              Pilihan Contoh Siap Pakai
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {starterPresets.map((preset) => (
                <div
                  key={preset.title}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="text-xs sm:text-sm font-bold text-[#0A2558]">
                      {preset.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-3 whitespace-pre-line leading-relaxed">
                      {preset.content}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openCreateModal(preset)}
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                    className="w-full h-8 text-xs font-semibold border-slate-200 text-[#0A2558] hover:bg-white cursor-pointer"
                  >
                    Gunakan Contoh Ini
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Split Workspace: Left Editor (7 Cols) & Right Document Preview (5 Cols) */
        activeTemplate && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Modern, Streamlined Editor Form */}
            <form
              onSubmit={handleSaveInline}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden"
            >
              {/* Form Header: Title Input + Default Toggle + Delete */}
              <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Pengaturan Template
                  </span>

                  <div className="flex items-center gap-3">
                    {/* Default Status Switch */}
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editIsDefault}
                        onChange={(e) => setEditIsDefault(e.target.checked)}
                        className="sr-only"
                      />
                      <span
                        className={`w-8 h-4.5 rounded-full flex items-center px-0.5 transition-colors ${
                          editIsDefault ? "bg-[#159B75]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            editIsDefault ? "translate-x-3.5" : "translate-x-0"
                          }`}
                        />
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        {editIsDefault ? (
                          <span className="text-[#159B75] font-bold">Default</span>
                        ) : (
                          "Standar"
                        )}
                      </span>
                    </label>

                    {/* Delete button (with confirmation modal) */}
                    <button
                      type="button"
                      onClick={() => setTemplateToDelete(activeTemplate)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Hapus template ini"
                      aria-label="Hapus template"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Template Name Input */}
                <div className="space-y-1">
                  <label
                    htmlFor="inline-template-title"
                    className="text-xs font-semibold text-[#0A2558] block"
                  >
                    Nama Template
                  </label>
                  <input
                    id="inline-template-title"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={120}
                    required
                    placeholder="Contoh: Undangan Resmi Kolaborasi CSR"
                    className="w-full h-10 text-sm font-semibold bg-white border border-slate-200 rounded-xl px-3.5 text-[#0A2558] placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-[#0E60A1] focus-visible:ring-2 focus-visible:ring-[#0E60A1]/15 transition-all"
                  />
                </div>

                {/* Response Deadline Row (Calendar + Quick Day Chips) */}
                <div className="pt-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="inline-template-deadline-date"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2558]"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#0E60A1]" />
                      <span>Batas Waktu Respons Mitra</span>
                    </label>

                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                      {formatDeadlineIndoWithDay(editDeadlineDate)} ({deadlineDaysDiff} hari)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Compact Datepicker */}
                    <div className="relative">
                      <input
                        id="inline-template-deadline-date"
                        type="date"
                        min={todayDateStr}
                        value={editDeadlineDate}
                        onChange={(e) => setEditDeadlineDate(e.target.value)}
                        required
                        className="h-9.5 text-xs sm:text-sm font-semibold bg-white border border-slate-200 rounded-xl px-3 text-[#0A2558] focus-visible:outline-none focus-visible:border-[#0E60A1] focus-visible:ring-2 focus-visible:ring-[#0E60A1]/15 cursor-pointer shadow-2xs"
                      />
                    </div>

                    {/* Quick Presets */}
                    <div className="flex items-center gap-1.5">
                      {[
                        { days: 3, label: "+3 Hari" },
                        { days: 7, label: "+7 Hari (Standar)" },
                        { days: 14, label: "+14 Hari" },
                        { days: 30, label: "+30 Hari" },
                      ].map((preset) => {
                        const targetStr = getLocalDateString(preset.days);
                        const isSelected = editDeadlineDate === targetStr;
                        return (
                          <button
                            key={preset.days}
                            type="button"
                            onClick={() => setEditDeadlineDate(targetStr)}
                            className={`h-9.5 px-3.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#0E60A1] hover:bg-[#0D5B99] text-white shadow-xs"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-[#0A2558]"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Body: Naskah Pesan & Variable Toolbar */}
              <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col">
                {inlineError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{inlineError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="inline-template-content"
                    className="text-xs font-semibold text-[#0A2558]"
                  >
                    Isi Naskah Surat
                  </label>
                  <span
                    className={`text-xs ${
                      editContent.length > 1800
                        ? "text-amber-600 font-bold"
                        : "text-slate-400"
                    }`}
                  >
                    {editContent.length} / 2000 karakter
                  </span>
                </div>

                {/* Streamlined Variable Insertion Toolbar */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Sisipkan Variabel Otomatis:
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsTipsModalOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E60A1] hover:underline cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Panduan</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {PLACEHOLDERS.map((ph) => (
                      <button
                        key={ph.token}
                        type="button"
                        onClick={() =>
                          insertPlaceholderAtCursor(
                            ph.token,
                            inlineTextareaRef,
                            editContent,
                            setEditContent
                          )
                        }
                        title={`${ph.label}: ${ph.description} (Contoh: ${ph.sample})`}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-slate-200 hover:border-[#0E60A1] hover:text-[#0E60A1] hover:bg-[#EDF6FF]/60 text-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                      >
                        <Plus className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ph.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea */}
                <textarea
                  ref={inlineTextareaRef}
                  id="inline-template-content"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={12}
                  maxLength={2000}
                  required
                  placeholder="Tuliskan naskah surat resmi di sini..."
                  className="w-full text-xs sm:text-[13px] bg-white border border-slate-200 rounded-xl p-4 text-[#0A2558] placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-[#0E60A1] focus-visible:ring-2 focus-visible:ring-[#0E60A1]/15 resize-y transition-all leading-relaxed font-normal min-h-[280px]"
                />
              </div>

              {/* Form Footer: Dirty Indicator & Action Buttons */}
              <div className="px-5 sm:px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  {isDirty ? (
                    <span className="font-semibold text-amber-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      Perubahan belum disimpan
                    </span>
                  ) : (
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#159B75]" />
                      Semua perubahan tersimpan
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2558] transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>Pratinjau Hasil</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSavingInline || !isDirty}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-2xs shadow-[#10519B]/20 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]"
                  >
                    {isSavingInline ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>{isSavingInline ? "Menyimpan..." : "Simpan Perubahan"}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* RIGHT COLUMN: Formal Executive Document Preview (Letterhead) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
              {/* Document Header Bar */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#0E60A1]" />
                  <span className="text-xs font-bold text-[#0A2558]">
                    Pratinjau Surat Resmi
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Highlight Variables Switch */}
                  <button
                    type="button"
                    onClick={() => setHighlightVariables((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      highlightVariables
                        ? "bg-[#EDF6FF] border-[#0E60A1] text-[#0E60A1]"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    title="Sorot variabel dinamis yang terisi otomatis"
                  >
                    <Sparkles className="w-3 h-3 text-[#0E60A1]" />
                    <span>{highlightVariables ? "Sembunyikan Tag" : "Sorot Variabel"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Buka pratinjau penuh"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Document Paper Sheet */}
              <div className="p-5 sm:p-6 bg-[#F8FAFC] flex-1 flex flex-col justify-between space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  {/* Formal Letterhead (Kop Surat) */}
                  <div className="px-5 py-4 border-b border-slate-200 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#0A2558] tracking-wider uppercase">
                          {companyName || "PT SAMUDRA ENERGI NUSANTARA"}
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Divisi Corporate Social Responsibility (CSR)
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                        {isOverdueCategory ? "Pemberitahuan" : "Surat Resmi"}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                          Kepada
                        </span>
                        <span className="text-slate-800 font-medium">
                          Yayasan Bahari Lestari Indonesia
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                          Tenggat Respons
                        </span>
                        <span className="text-[#10519B] font-bold">
                          {formatDeadlineIndoWithDay(editDeadlineDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Letter Body Text */}
                  <div className="p-5 max-h-[380px] overflow-y-auto text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                    {renderSimulatedLetterBody(
                      editContent.trim() || activeTemplate.content
                    )}
                  </div>
                </div>

                {/* Subtext info */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>Simulasi tampilan yang diterima oleh mitra</span>
                  <span>Diperbarui {formatDate(activeTemplate.updatedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Modal Pratinjau Pesan Terisi (Full Screen Preview) */}
      <Modal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        title="Pratinjau Naskah Surat Terisi"
        description="Simulasi dokumen resmi dengan variabel dinamis terisi yang akan diterima oleh mitra pelaksana."
        maxWidth="lg"
        footer={
          <div className="flex justify-end w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPreviewModalOpen(false)}
              className="h-9 px-4 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Tutup Pratinjau
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed max-h-[460px] overflow-y-auto space-y-4">
            <div className="border-b border-slate-200 pb-3 mb-3">
              <p className="text-xs font-bold text-[#0A2558] tracking-wider uppercase">
                {companyName || "PT SAMUDRA ENERGI NUSANTARA"}
              </p>
              <p className="text-[11px] text-slate-500">
                Divisi Corporate Social Responsibility (CSR)
              </p>
            </div>
            {renderPreviewText(editContent || activeTemplate?.content || "")}
          </div>
        </div>
      </Modal>

      {/* Modal Panduan Variabel */}
      <Modal
        isOpen={isTipsModalOpen}
        onClose={() => setIsTipsModalOpen(false)}
        title="Panduan Variabel Otomatis"
        description="Daftar variabel pintar yang otomatis digantikan oleh sistem dengan data riil saat surat dikirimkan."
        maxWidth="lg"
        footer={
          <div className="flex justify-end w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTipsModalOpen(false)}
              className="h-9 px-4 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Tutup
            </Button>
          </div>
        }
      >
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
          {PLACEHOLDERS.map((ph) => (
            <div
              key={ph.token}
              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-1">
                <code className="px-2 py-0.5 rounded-md bg-[#EDF6FF] border border-[#CBE7FD] text-[#0A2558] font-bold text-xs">
                  {ph.token}
                </code>
                <p className="text-slate-600">{ph.description}</p>
              </div>
              <span className="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 shrink-0">
                Contoh: <strong className="text-slate-700">{ph.sample}</strong>
              </span>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal Buat Template Baru */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => !isCreating && setIsCreateModalOpen(false)}
        title={
          isOverdueCategory
            ? "Buat Template Notifikasi Overdue"
            : "Buat Template Undangan Baru"
        }
        description={
          isOverdueCategory
            ? "Buat naskah email pemberitahuan ketika undangan kolaborasi melewati batas tenggat respons."
            : "Buat naskah undangan baru untuk langsung dipilih pada saat mengundang mitra pelaksana."
        }
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-end gap-2.5 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={isCreating}
              className="h-9 px-4 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Batal
            </Button>
            <button
              type="submit"
              form="create-template-form"
              disabled={isCreating}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-105 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10519B]"
            >
              {isCreating ? "Menyimpan..." : "Simpan Template"}
            </button>
          </div>
        }
      >
        <form
          id="create-template-form"
          onSubmit={handleCreateTemplate}
          className="space-y-4"
        >
          {createFormError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{createFormError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="new-template-title"
              className="text-xs font-semibold text-[#0A2558] block"
            >
              Nama Template <span className="text-rose-600">*</span>
            </label>
            <input
              id="new-template-title"
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                isOverdueCategory
                  ? "Contoh: Pemberitahuan Pembatalan Undangan Formal"
                  : "Contoh: Undangan Kolaborasi Program Lingkungan"
              }
              maxLength={120}
              required
              className="w-full h-10 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl px-3.5 text-[#0A2558] placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-[#0E60A1] focus-visible:ring-2 focus-visible:ring-[#0E60A1]/15 transition-all"
            />
          </div>

          {/* Input Batas Waktu Tanggapan (Kalender) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <label
                htmlFor="new-template-deadline-date"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A2558]"
              >
                <Calendar className="w-3.5 h-3.5 text-[#0E60A1]" />
                <span>Batas Waktu Respons Mitra</span>
                <span className="text-rose-600">*</span>
              </label>
              {newDeadlineDate && (
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {formatDeadlineIndoWithDay(newDeadlineDate)} ({getDaysDifferenceFromToday(newDeadlineDate)} hari)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <input
                id="new-template-deadline-date"
                type="date"
                min={todayDateStr}
                value={newDeadlineDate}
                onChange={(e) => setNewDeadlineDate(e.target.value)}
                required
                className="h-9.5 text-xs sm:text-sm font-semibold bg-white border border-slate-200 rounded-xl px-3 text-[#0A2558] focus-visible:outline-none focus-visible:border-[#0E60A1] cursor-pointer shadow-2xs"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { days: 3, label: "+3 Hari" },
                  { days: 7, label: "+7 Hari (Standar)" },
                  { days: 14, label: "+14 Hari" },
                  { days: 30, label: "+30 Hari" },
                ].map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() =>
                      setNewDeadlineDate(getLocalDateString(preset.days))
                    }
                    className={`h-9.5 px-3.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      newDeadlineDate === getLocalDateString(preset.days)
                        ? "bg-[#0E60A1] border-[#0E60A1] text-white shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0A2558]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="new-template-content"
                className="text-xs font-semibold text-[#0A2558]"
              >
                Isi Naskah Surat <span className="text-rose-600">*</span>
              </label>
              <span className="text-xs text-slate-400">
                {newContent.length} / 2000 karakter
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-2">
              {PLACEHOLDERS.map((ph) => (
                <button
                  key={ph.token}
                  type="button"
                  onClick={() =>
                    insertPlaceholderAtCursor(
                      ph.token,
                      createTextareaRef,
                      newContent,
                      setNewContent
                    )
                  }
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-slate-200 hover:border-[#0E60A1] hover:text-[#0E60A1] text-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ph.shortLabel}</span>
                </button>
              ))}
            </div>

            <textarea
              ref={createTextareaRef}
              id="new-template-content"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Tuliskan naskah surat resmi di sini..."
              rows={8}
              maxLength={2000}
              required
              className="w-full text-xs sm:text-sm bg-white border border-slate-200 rounded-xl p-3.5 text-[#0A2558] placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-[#0E60A1] focus-visible:ring-2 focus-visible:ring-[#0E60A1]/15 resize-y transition-all leading-relaxed"
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={newIsDefault}
              onChange={(e) => setNewIsDefault(e.target.checked)}
              className="rounded border-slate-300 text-[#047857] focus-visible:ring-2 focus-visible:ring-[#047857] cursor-pointer"
            />
            <div className="text-xs">
              <span className="font-bold text-[#0A2558] block">
                Jadikan sebagai template utama (Default)
              </span>
              <span className="text-slate-500">
                {isOverdueCategory
                  ? "Otomatis dipakai sistem untuk email pemberitahuan Overdue."
                  : "Otomatis terisi saat membuka form Undang Mitra."}
              </span>
            </div>
          </label>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus */}
      <Modal
        isOpen={!!templateToDelete}
        onClose={() => !isDeleting && setTemplateToDelete(null)}
        title="Hapus Template Naskah"
        description="Tindakan ini permanen dan tidak dapat dibatalkan."
        maxWidth="sm"
        footer={
          <div className="flex items-center justify-end gap-2.5 w-full">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTemplateToDelete(null)}
              disabled={isDeleting}
              className="h-9 px-4 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              isLoading={isDeleting}
              className="h-9 px-4 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              Hapus Template
            </Button>
          </div>
        }
      >
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Apakah Anda yakin ingin menghapus template{" "}
          <strong className="text-[#0A2558]">
            &quot;{templateToDelete?.title}&quot;
          </strong>
          ?
        </p>
      </Modal>
    </div>
  );
}
