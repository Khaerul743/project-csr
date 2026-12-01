"use client";

import React, { useState } from "react";
import {
  Building2,
  Globe,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Briefcase,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RegionSelectGroup } from "@/components/ui/region-select-group";

interface CompanyRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedUser: any) => void;
}

export function CompanyRegisterModal({
  isOpen,
  onClose,
  onSuccess,
}: CompanyRegisterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    industry: "",
    description: "",
    email: "",
    phone: "",
    city: "",
    province: "",
    website: "",
    address: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim()) {
      setErrorMessage("Nama resmi perusahaan wajib diisi.");
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Gagal mendaftarkan profil perusahaan.");
      }

      // Perbarui token sesi dan informasi user lokal
      if (json.data?.accessToken) {
        localStorage.setItem("accessToken", json.data.accessToken);
        document.cookie = `token=${json.data.accessToken}; path=/; max-age=86400`;
      }
      if (json.data?.user) {
        localStorage.setItem("user", JSON.stringify(json.data.user));
      }

      onSuccess(json.data.user);
      onClose();
    } catch (err: any) {
      setErrorMessage(
        err.message || "Terjadi kesalahan sistem saat mendaftarkan perusahaan."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Daftarkan Profil Perusahaan Sponsor"
      description="Lengkapi data dasar korporasi Anda untuk memulai perencanaan dan evaluasi program CSR terpadu."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200/90 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Informasi Jalur Role & Step Tracker */}
        <div className="p-3.5 rounded-2xl bg-[#0E60A1] text-white border border-[#0D5B99] shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-white block">
              Langkah 3: Pengisian Profil Identitas Perusahaan
            </span>
            <span className="text-blue-100">
              Akun Anda akan otomatis ditetapkan sebagai peran <strong className="text-white font-semibold">MANAGEMENT</strong> setelah profil disimpan.
            </span>
          </div>
        </div>

        {/* Section 1: Profil Utama */}
        <div className="space-y-3 pt-1">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            1. Profil Utama Perusahaan
          </div>

          <Input
            label={
              <>
                Nama Resmi Perusahaan <span className="text-rose-500">*</span>
              </>
            }
            name="name"
            placeholder="Contoh: PT Sumber Daya Hijau Nusantara"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Sektor / Bidang Industri
            </label>
            <div className="relative">
              <select
                name="industry"
                value={formData.industry}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, industry: e.target.value }))
                }
                className="w-full h-10 px-3 text-xs bg-white border border-slate-200 hover:border-slate-300 rounded-xl outline-none focus:border-[#10519B] focus:ring-2 focus:ring-[#10519B]/15 transition-all text-slate-800"
              >
                <option value="">Pilih Sektor Industri...</option>
                <option value="Energi & Sumber Daya Mineral">Energi & Sumber Daya Mineral</option>
                <option value="Perbankan & Jasa Keuangan">Perbankan & Jasa Keuangan</option>
                <option value="Teknologi Informasi & Telekomunikasi">Teknologi Informasi & Telekomunikasi</option>
                <option value="Manufaktur & Industri Berat">Manufaktur & Industri Berat</option>
                <option value="Pertanian, Kehutanan & Perkebunan">Pertanian, Kehutanan & Perkebunan</option>
                <option value="Kesehatan & Farmasi">Kesehatan & Farmasi</option>
                <option value="Transportasi & Logistik">Transportasi & Logistik</option>
                <option value="Konstruksi & Properti">Konstruksi & Properti</option>
                <option value="Konsumen & FMCG">Konsumen & FMCG</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          <Textarea
            label="Deskripsi Singkat & Visi Keberlanjutan"
            name="description"
            placeholder="Jelaskan bidang usaha utama dan komitmen keberlanjutan sosial atau fokus CSR perusahaan Anda..."
            rows={3}
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        {/* Section 2: Kontak Resmi */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            2. Kontak & Komunikasi Resmi
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Email Resmi CSR / Komunikasi"
              name="email"
              type="email"
              placeholder="csr@perusahaan.co.id"
              leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
              value={formData.email}
              onChange={handleChange}
            />
            <Input
              label="Nomor Telepon / Hotline"
              name="phone"
              placeholder="+62 21 555 1234"
              leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <Input
            label="Situs Web Resmi"
            name="website"
            placeholder="https://perusahaan.co.id"
            leftIcon={<Globe className="w-4 h-4 text-slate-400" />}
            value={formData.website}
            onChange={handleChange}
          />
        </div>

        {/* Section 3: Domisili & Kantor */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            3. Domisili Kantor Pusat
          </div>

          {/* Pemilihan Wilayah Terintegrasi (Provinsi -> Kota/Kabupaten) */}
          <RegionSelectGroup
            province={formData.province}
            city={formData.city}
            onProvinceChange={(prov) =>
              setFormData((prev) => ({ ...prev, province: prov, city: "" }))
            }
            onCityChange={(cit) =>
              setFormData((prev) => ({ ...prev, city: cit }))
            }
            provinceLabel="Provinsi Kantor Pusat"
            cityLabel="Kota / Kabupaten"
            provincePlaceholder="Pilih Provinsi..."
            cityPlaceholder="Pilih Kota / Kabupaten..."
            provinceHelperText="Pilih provinsi domisili kantor pusat"
            cityHelperText="Pilih kota/kabupaten kantor pusat"
          />

          <Input
            label="Alamat Lengkap Kantor"
            name="address"
            placeholder="Gedung Menara Tower Lt. 18, Jl. Jend. Sudirman Kav. 21..."
            value={formData.address}
            onChange={handleChange}
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isLoading}
            className="text-xs font-semibold cursor-pointer rounded-xl"
          >
            Batal
          </Button>
          <button
            type="submit"
            disabled={isLoading}
            className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#1A60B0] via-[#10519B] to-[#073E8A] hover:brightness-110 active:scale-[0.99] text-white text-xs font-bold shadow-md shadow-[#10519B]/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan Perusahaan...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Konfirmasi &amp; Daftarkan Perusahaan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
