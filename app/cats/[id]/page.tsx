"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api, { API_BASE } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Cat, ShieldCheck, Camera, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

type CatData = {
  id: number;
  name: string;
  photo_url: string;
  gender: string;
  age: number;
  weight: number;
  breed: string;
  neutered: boolean;
  temperament: string;
  fearful: boolean;
  aggressive: boolean;
  social_with_cats: boolean;
  food_type: string;
  food_schedule: string;
  medical_conditions: string;
  food_allergies: string;
  medicine_allergies: string;
  current_medications: string;
  flea_prevention_date: string;
  vaccinated: boolean;
  vaccinations: { id: number; vaccine_name: string; date: string; next_date: string }[];
};

export default function CatDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [cat, setCat] = useState<CatData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newVax, setNewVax] = useState({ vaccine_name: "", date: "", next_date: "" });

  useEffect(() => {
    if (!authLoading && !user) { router.push("/login"); return; }
    if (user) {
      api.get(`/api/cats/${params.id}`)
        .then((res) => setCat(res.data))
        .catch(() => router.push("/dashboard"))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, params.id, router]);

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !cat) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("photo", file);
    try {
      const res = await api.post(`/api/cats/${cat.id}/photo`, formData);
      setCat((p) => (p ? { ...p, photo_url: res.data.photo_url } : p));
    } catch { alert("อัปโหลดไม่สำเร็จ"); }
    finally { setUploading(false); }
  };

  const handleDelete = async () => {
    if (!cat || !confirm(`ต้องการลบโปรไฟล์ "${cat.name}"?`)) return;
    try {
      await api.delete(`/api/cats/${cat.id}`);
      router.push("/dashboard");
    } catch { alert("ลบไม่สำเร็จ"); }
  };

  const addVaccination = async () => {
    if (!newVax.vaccine_name || !cat) return;
    try {
      const res = await api.post(`/api/cats/${cat.id}/vaccinations`, newVax);
      setCat((p) => p ? { ...p, vaccinations: [...p.vaccinations, res.data], vaccinated: true } : p);
      setNewVax({ vaccine_name: "", date: "", next_date: "" });
    } catch { alert("เพิ่มวัคซีนไม่สำเร็จ"); }
  };

  const deleteVaccination = async (vaxId: number) => {
    if (!cat) return;
    try {
      await api.delete(`/api/cats/${cat.id}/vaccinations/${vaxId}`);
      setCat((p) => p ? { ...p, vaccinations: p.vaccinations.filter((v) => v.id !== vaxId) } : p);
    } catch { alert("ลบไม่สำเร็จ"); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb]">
        <Navbar />
        <div className="flex items-center justify-center h-[70vh]">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (!cat) return null;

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
          {/* Header with photo */}
          <div className="flex items-center gap-5 mb-6">
            <div className="w-24 h-24 rounded-2xl bg-accent-light flex items-center justify-center overflow-hidden relative group">
              {cat.photo_url ? (
                <img src={API_BASE + cat.photo_url} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl">🐱</span>
              )}
              <label className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-5 h-5 text-white" />
                <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
              </label>
              {uploading && <div className="absolute inset-0 bg-white/60 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-accent" /></div>}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-heading">{cat.name}</h1>
                {cat.vaccinated && <ShieldCheck className="w-5 h-5 text-green-500" />}
              </div>
              <p className="text-muted text-sm mt-1">
                {[cat.breed, cat.gender === "male" ? "ผู้" : "เมีย", cat.age ? `${cat.age} เดือน` : "", cat.weight ? `${cat.weight} กก.` : ""].filter(Boolean).join(" · ")}
              </p>
              {cat.neutered && <span className="inline-block mt-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">ทำหมันแล้ว</span>}
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {cat.temperament && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">นิสัย</span><p className="text-heading-dark">{cat.temperament}</p></div>}
            {cat.food_type && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">อาหาร</span><p className="text-heading-dark">{cat.food_type}</p></div>}
            {cat.food_schedule && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">เวลาให้อาหาร</span><p className="text-heading-dark">{cat.food_schedule}</p></div>}
            {cat.flea_prevention_date && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">ป้องกันเห็บหมัดล่าสุด</span><p className="text-heading-dark">{new Date(cat.flea_prevention_date).toLocaleDateString("th-TH")}</p></div>}
            {cat.medical_conditions && <div className="col-span-2"><span className="text-muted-lighter text-xs uppercase tracking-wider">โรคประจำตัว</span><p className="text-heading-dark">{cat.medical_conditions}</p></div>}
            {cat.food_allergies && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">แพ้อาหาร</span><p className="text-heading-dark">{cat.food_allergies}</p></div>}
            {cat.medicine_allergies && <div><span className="text-muted-lighter text-xs uppercase tracking-wider">แพ้ยา</span><p className="text-heading-dark">{cat.medicine_allergies}</p></div>}
            {cat.current_medications && <div className="col-span-2"><span className="text-muted-lighter text-xs uppercase tracking-wider">ยาที่ต้องกิน</span><p className="text-heading-dark">{cat.current_medications}</p></div>}
          </div>

          {/* Behavior badges */}
          <div className="flex gap-2 mt-4 flex-wrap">
            {cat.fearful && <span className="text-[11px] bg-yellow-50 text-yellow-700 px-2.5 py-1 rounded-full">ขี้กลัว</span>}
            {cat.aggressive && <span className="text-[11px] bg-red-50 text-red-600 px-2.5 py-1 rounded-full">ดุ</span>}
            {cat.social_with_cats && <span className="text-[11px] bg-green-50 text-green-600 px-2.5 py-1 rounded-full">เข้ากับแมวอื่นได้</span>}
            {!cat.social_with_cats && <span className="text-[11px] bg-orange-50 text-orange-600 px-2.5 py-1 rounded-full">ไม่เข้ากับแมวอื่น</span>}
          </div>

          {/* Vaccinations */}
          <div className="border-t border-border-light mt-6 pt-5">
            <h3 className="text-sm font-semibold text-heading mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              ประวัติวัคซีน
            </h3>
            {cat.vaccinations?.length > 0 ? (
              <div className="space-y-2 mb-4">
                {cat.vaccinations.map((v) => (
                  <div key={v.id} className="flex items-center justify-between bg-green-50/50 rounded-xl px-4 py-2.5">
                    <div>
                      <span className="text-sm font-medium text-heading-dark">{v.vaccine_name}</span>
                      <span className="text-muted text-xs ml-2">{v.date ? new Date(v.date).toLocaleDateString("th-TH") : ""}</span>
                      {v.next_date && <span className="text-muted text-xs ml-2">(ฉีดครั้งถัดไป: {new Date(v.next_date).toLocaleDateString("th-TH")})</span>}
                    </div>
                    <button onClick={() => deleteVaccination(v.id)} className="text-muted-lighter hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted text-sm mb-4">ยังไม่มีข้อมูลวัคซีน</p>
            )}

            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input value={newVax.vaccine_name} onChange={(e) => setNewVax((p) => ({ ...p, vaccine_name: e.target.value }))} placeholder="ชื่อวัคซีน" className="bg-input-bg border border-border-light rounded-[10px] px-3 py-2 text-[12px] input-warm font-sans" />
              <input type="date" value={newVax.date} onChange={(e) => setNewVax((p) => ({ ...p, date: e.target.value }))} className="bg-input-bg border border-border-light rounded-[10px] px-3 py-2 text-[12px] input-warm font-sans" />
              <button onClick={addVaccination} className="bg-green-50 text-green-600 text-[12px] px-4 rounded-[10px] font-medium hover:bg-green-100 transition-colors">เพิ่ม</button>
            </div>
          </div>

          <button onClick={handleDelete} className="mt-6 w-full bg-red-50 hover:bg-red-100 text-red-500 py-2.5 rounded-full text-[13px] font-medium transition-colors">
            ลบโปรไฟล์แมว
          </button>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
