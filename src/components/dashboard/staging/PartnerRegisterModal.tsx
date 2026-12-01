"use client";

import React, { useState } from "react";
import {
  HeartHandshake,
  Globe,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RegionSelectGroup } from "@/components/ui/region-select-group";

interface PartnerRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedUser: any) => void;
}

export function PartnerRegisterModal({
  isOpen,
  onClose,
  onSuccess,
}: PartnerRegisterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    organizationType: "",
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
      setErrorMessage("Nama resmi lembaga mitra wajib diisi.");
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Gagal mendaftarkan lembaga mitra.");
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
        err.message || "Terjadi kesalahan sistem saat mendaftarkan lembaga mitra."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Daftarkan Lembaga Mitra Pelaksana (NGO)"
      description="Lengkapi data dasar yayasan, organisasi nirlaba, atau komunitas pelaksana Anda untuk mulai mengajukan proposal inisiatif CSR."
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
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 text-[#10519B] flex items-center justify-center shrink-0 shadow-xs">
            <HeartHandshake className="w-5 h-5 text-[#10519B]" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-[#181343] block">
              Langkah 3: Pengisian Profil Identitas Lembaga Mitra Pelaksana
            </span>
            <span className="text-slate-600">
              Akun Anda akan otomatis ditetapkan sebagai peran <strong className="text-slate-800 font-semibold">PARTNER_ADMIN</strong> setelah profil disimpan.
            </span>
          </div>
        </div>

        {/* Section 1: Profil Utama Lembaga */}
        <div className="space-y-3 pt-1">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            1. Profil Utama Lembaga
          </div>

          <Input
            label={
              <>
                Nama Yayasan / Lembaga / Komunitas <span className="text-rose-500">*</span>
              </>
            }
            name="name"
            placeholder="Contoh: Yayasan Konservasi Bahari Nusantara"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Bentuk Lembaga / Organisasi
            </label>
            <div className="relative">
              <select
                name="organizationType"
                value={formData.organizationType}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    organizationType: e.target.value,
                  }))
                }
                className="w-full h-10 px-3 text-xs bg-white border border-slate-200 hover:border-slate-300 rounded-xl outline-none focus:border-[#10519B] focus:ring-2 focus:ring-[#10519B]/15 transition-all text-slate-800"
              >
                <option value="">Pilih Bentuk Lembaga...</option>
                <option value="Yayasan Sosial / Kemanusiaan">Yayasan Sosial / Kemanusiaan</option>
                <option value="Lembaga Swadaya Masyarakat (LSM / NGO)">Lembaga Swadaya Masyarakat (LSM / NGO)</option>
                <option value="Lembaga Filantropi / Amil Zakat">Lembaga Filantropi / Amil Zakat</option>
                <option value="Perkumpulan / Komunitas Penggerak">Perkumpulan / Komunitas Penggerak</option>
                <option value="Lembaga Pendidikan & Riset Sosial">Lembaga Pendidikan & Riset Sosial</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          <Textarea
            label="Profil Singkat & Fokus Isu Dampak Sosial"
            name="description"
            placeholder="Jelaskan visi sosial lembaga, rekam jejak program, dan fokus isu (misalnya: pemberdayaan UMKM pesisir, pendidikan anak pelosok, penanaman mangrove)..."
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
              label="Email Resmi Lembaga"
              name="email"
              type="email"
              placeholder="sekretariat@organisasi.id"
              leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
              value={formData.email}
              onChange={handleChange}
            />
            <Input
              label="Nomor Telepon / WhatsApp Resmi"
              name="phone"
              placeholder="+62 812 3456 7890"
              leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <Input
            label="Situs Web Resmi / Akun Media Sosial"
            name="website"
            placeholder="https://organisasi.id atau instagram.com/organisasi"
            leftIcon={<Globe className="w-4 h-4 text-slate-400" />}
            value={formData.website}
            onChange={handleChange}
          />
        </div>

        {/* Section 3: Domisili Sekretariat */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            3. Domisili & Sekretariat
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
            provinceLabel="Provinsi Domisili"
            cityLabel="Kota / Kabupaten"
            provincePlaceholder="Pilih Provinsi..."
            cityPlaceholder="Pilih Kota / Kabupaten..."
            provinceHelperText="Pilih provinsi domisili sekretariat"
            cityHelperText="Pilih kota/kabupaten sekretariat"
          />

          <Input
            label="Alamat Lengkap Sekretariat"
            name="address"
            placeholder="Jl. Dharmawangsa Indah No. 45, Kecamatan Gubeng..."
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
                <span>Mendaftarkan Mitra...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Konfirmasi &amp; Daftarkan Mitra</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}