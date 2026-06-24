"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api, { API_BASE } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Camera, Loader2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

type Vaccination = {
  id?: number;
  vaccine_name: string;
  date: string;
  next_date: string;
};

export default function NewCatPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [catId, setCatId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");

  const [form, setForm] = useState({
    name: "",
    gender: "male",
    age: "",
    weight: "",
    breed: "",
    neutered: false,
    temperament: "",
    fearful: false,
    aggressive: false,
    social_with_cats: true,
    food_type: "",
    food_schedule: "",
    medical_conditions: "",
    food_allergies: "",
    medicine_allergies: "",
    current_medications: "",
    flea_prevention_date: "",
    vaccinated: false,
  });

  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [newVax, setNewVax] = useState({ vaccine_name: "", date: "", next_date: "" });

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const updateForm = (key: string, value: any) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      alert("กรุณากรอกชื่อแมว");
      return;
    }
    setSaving(true);
    try {
      const res = await api.post("/api/cats", {
        ...form,
        age: form.age ? Number(form.age) : 0,
        weight: form.weight ? Number(form.weight) : 0,
      });
      setCatId(res.data.id);
      router.push("/dashboard");
    } catch (err: any) {
      alert(err.response?.data?.error || "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !catId) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("photo", file);
    try {
      const res = await api.post(`/api/cats/${catId}/photo`, formData);
      setPhotoUrl(res.data.photo_url);
    } catch {
      alert("อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  const addVaccination = async () => {
    if (!newVax.vaccine_name || !catId) return;
    try {
      await api.post(`/api/cats/${catId}/vaccinations`, newVax);
      setVaccinations((p) => [...p, newVax]);
      setNewVax({ vaccine_name: "", date: "", next_date: "" });
      updateForm("vaccinated", true);
    } catch {
      alert("เพิ่มวัคซีนไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 pt-24 pb-16">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-muted hover:text-accent transition-colors mb-6 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          กลับไปแดชบอร์ด
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 md:p-8 border border-border-light shadow-sm"
        >
          <h1 className="text-xl font-bold text-heading mb-6">เพิ่มโปรไฟล์แมว</h1>

          {/* Photo */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-2xl bg-accent-light flex items-center justify-center overflow-hidden relative group">
              {photoUrl ? (
                <img src={API_BASE + photoUrl} alt="cat" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl">🐱</span>
              )}
              {catId && (
                <label className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-5 h-5 text-white" />
                  <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
                </label>
              )}
            </div>
            {uploading && <span className="text-xs text-muted">กำลังอัปโหลด...</span>}
          </div>

          <div className="space-y-4">
            {/* Basic info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">ชื่อแมว *</label>
                <input value={form.name} onChange={(e) => updateForm("name", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">เพศ</label>
                <select value={form.gender} onChange={(e) => updateForm("gender", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans">
                  <option value="male">ผู้</option>
                  <option value="female">เมีย</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">อายุ (เดือน)</label>
                <input type="number" value={form.age} onChange={(e) => updateForm("age", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">น้ำหนัก (กก.)</label>
                <input type="number" step="0.1" value={form.weight} onChange={(e) => updateForm("weight", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">สายพันธุ์</label>
                <input value={form.breed} onChange={(e) => updateForm("breed", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-heading-dark cursor-pointer">
                <input type="checkbox" checked={form.neutered} onChange={(e) => updateForm("neutered", e.target.checked)} className="accent-accent" />
                ทำหมันแล้ว
              </label>
              <label className="flex items-center gap-2 text-sm text-heading-dark cursor-pointer">
                <input type="checkbox" checked={form.vaccinated} onChange={(e) => updateForm("vaccinated", e.target.checked)} className="accent-accent" />
                <ShieldCheck className="w-4 h-4 text-green-500" />
                ฉีดวัคซีนแล้ว
              </label>
            </div>

            {/* Behavior */}
            <div>
              <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">นิสัย</label>
              <input value={form.temperament} onChange={(e) => updateForm("temperament", e.target.value)} placeholder="เช่น ขี้เล่น สงบ" className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-heading-dark cursor-pointer">
                <input type="checkbox" checked={form.fearful} onChange={(e) => updateForm("fearful", e.target.checked)} className="accent-accent" />
                ขี้กลัว
              </label>
              <label className="flex items-center gap-2 text-sm text-heading-dark cursor-pointer">
                <input type="checkbox" checked={form.aggressive} onChange={(e) => updateForm("aggressive", e.target.checked)} className="accent-accent" />
                ดุ
              </label>
              <label className="flex items-center gap-2 text-sm text-heading-dark cursor-pointer">
                <input type="checkbox" checked={form.social_with_cats} onChange={(e) => updateForm("social_with_cats", e.target.checked)} className="accent-accent" />
                เข้ากับแมวอื่นได้
              </label>
            </div>

            {/* Food */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">อาหารที่กิน</label>
                <input value={form.food_type} onChange={(e) => updateForm("food_type", e.target.value)} placeholder="เช่น อาหารเม็ดแมว เกรดพรีเมียม" className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">เวลาให้อาหาร</label>
                <input value={form.food_schedule} onChange={(e) => updateForm("food_schedule", e.target.value)} placeholder="เช่น 7:00, 12:00, 18:00" className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
            </div>

            {/* Medical */}
            <div>
              <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">โรคประจำตัว</label>
              <input value={form.medical_conditions} onChange={(e) => updateForm("medical_conditions", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">แพ้อาหาร</label>
                <input value={form.food_allergies} onChange={(e) => updateForm("food_allergies", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">แพ้ยา</label>
                <input value={form.medicine_allergies} onChange={(e) => updateForm("medicine_allergies", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">ยาที่ต้องกิน</label>
              <input value={form.current_medications} onChange={(e) => updateForm("current_medications", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
            </div>

            <div>
              <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">วันป้องกันเห็บหมัดล่าสุด</label>
              <input type="date" value={form.flea_prevention_date} onChange={(e) => updateForm("flea_prevention_date", e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
            </div>

            {/* Vaccinations */}
            {catId && (
              <div className="border-t border-border-light pt-4">
                <h3 className="text-sm font-semibold text-heading mb-3">ประวัติวัคซีน</h3>
                {vaccinations.map((v, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-heading-dark mb-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span>{v.vaccine_name}</span>
                    <span className="text-muted text-xs">{v.date}</span>
                  </div>
                ))}
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <input value={newVax.vaccine_name} onChange={(e) => setNewVax((p) => ({ ...p, vaccine_name: e.target.value }))} placeholder="ชื่อวัคซีน" className="bg-input-bg border border-border-light rounded-[10px] px-3 py-2 text-[12px] input-warm font-sans" />
                  <input type="date" value={newVax.date} onChange={(e) => setNewVax((p) => ({ ...p, date: e.target.value }))} className="bg-input-bg border border-border-light rounded-[10px] px-3 py-2 text-[12px] input-warm font-sans" />
                  <button onClick={addVaccination} className="bg-green-50 text-green-600 text-[12px] rounded-[10px] font-medium hover:bg-green-100 transition-colors">เพิ่ม</button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-6 w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-full text-[13px] font-medium tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> กำลังบันทึก...</> : "บันทึกโปรไฟล์แมว"}
          </button>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
