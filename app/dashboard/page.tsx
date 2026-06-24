"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Calendar,
  Cat,
  Plus,
  PawPrint,
  Bed,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  ShieldCheck,
  User,
  LogOut,
} from "lucide-react";

type Booking = {
  id: number;
  check_in: string;
  check_out: string;
  status: string;
  total_price: number;
  cat_count: number;
  room: { id: number; name: string; price: number };
  cats: { cat: { id: number; name: string } }[];
};

type CatProfile = {
  id: number;
  name: string;
  photo_url: string;
  breed: string;
  gender: string;
  age: number;
  vaccinated: boolean;
};

const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "รอชำระเงิน", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  paid: { label: "ชำระแล้ว", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  confirmed: { label: "ยืนยันแล้ว", color: "bg-green-100 text-green-700", icon: CheckCircle },
  checked_in: { label: "เข้าพักแล้ว", color: "bg-purple-100 text-purple-700", icon: Bed },
  completed: { label: "เสร็จสิ้น", color: "bg-gray-100 text-gray-600", icon: CheckCircle },
  cancelled: { label: "ยกเลิก", color: "bg-red-100 text-red-600", icon: XCircle },
};

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cats, setCats] = useState<CatProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"bookings" | "cats" | "profile">("bookings");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      Promise.all([
        api.get("/api/bookings"),
        api.get("/api/cats"),
      ])
        .then(([bRes, cRes]) => {
          setBookings(bRes.data || []);
          setCats(cRes.data || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleCancelBooking = async (id: number) => {
    if (!confirm("ต้องการยกเลิกการจองนี้?")) return;
    try {
      await api.put(`/api/bookings/${id}/cancel`);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
    } catch {
      alert("ไม่สามารถยกเลิกได้");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb]">
        <Navbar />
        <div className="flex items-center justify-center h-[70vh]">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const activeBookings = bookings.filter((b) => !["completed", "cancelled"].includes(b.status));
  const pastBookings = bookings.filter((b) => ["completed", "cancelled"].includes(b.status));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb]">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-heading">
              สวัสดี, {user.name}
            </h1>
            <p className="text-muted text-sm mt-1">{user.email}</p>
          </div>
          <button
            onClick={() => { logout(); router.push("/"); }}
            className="flex items-center gap-2 text-muted hover:text-red-500 text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            ออกจากระบบ
          </button>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 mb-6 border border-border-light shadow-sm">
          {[
            { key: "bookings" as const, label: "การจอง", icon: Calendar },
            { key: "cats" as const, label: "แมวของฉัน", icon: Cat },
            { key: "profile" as const, label: "โปรไฟล์", icon: User },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-accent text-white shadow-sm"
                  : "text-muted hover:text-heading"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-heading">การจองปัจจุบัน</h2>
              <Link
                href="/Room"
                className="text-accent text-sm font-medium hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                จองเพิ่ม
              </Link>
            </div>

            {activeBookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-border-light">
                <PawPrint className="w-10 h-10 text-muted-lighter mx-auto mb-3" />
                <p className="text-muted text-sm">ยังไม่มีการจอง</p>
                <Link
                  href="/Room"
                  className="inline-block mt-3 bg-accent text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-accent-hover transition-colors"
                >
                  จองเลย
                </Link>
              </div>
            ) : (
              activeBookings.map((b, index) => {
                const s = statusMap[b.status] || statusMap.pending;
                const Icon = s.icon;
                return (
                  <div key={b.id || `active-${index}`} className="bg-white rounded-2xl p-5 border border-border-light shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Bed className="w-4 h-4 text-accent" />
                          <span className="font-semibold text-heading text-sm">{b.room.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted text-xs">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(b.check_in).toLocaleDateString("th-TH")} — {new Date(b.check_out).toLocaleDateString("th-TH")}
                        </div>
                        <div className="flex items-center gap-2 text-muted text-xs mt-1">
                          <Cat className="w-3.5 h-3.5" />
                          {b.cats.map((c) => c.cat.name).join(", ")}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${s.color}`}>
                          <Icon className="w-3 h-3" />
                          {s.label}
                        </span>
                        <p className="text-accent font-bold text-sm mt-2">฿{b.total_price.toLocaleString()}</p>
                      </div>
                    </div>
                    {["pending", "paid"].includes(b.status) && (
                      <button
                        onClick={() => handleCancelBooking(b.id)}
                        className="mt-3 text-xs text-red-400 hover:text-red-600 transition-colors"
                      >
                        ยกเลิกการจอง
                      </button>
                    )}
                  </div>
                );
              })
            )}

            {pastBookings.length > 0 && (
              <>
                <h2 className="text-lg font-bold text-heading mt-6 mb-2">ประวัติการจอง</h2>
                {pastBookings.map((b, index) => {
                  const s = statusMap[b.status] || statusMap.pending;
                  const Icon = s.icon;
                  return (
                    <div key={b.id || `past-${index}`} className="bg-white rounded-2xl p-5 border border-border-light shadow-sm opacity-70">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Bed className="w-4 h-4 text-accent" />
                            <span className="font-semibold text-heading text-sm">{b.room.name}</span>
                          </div>
                          <div className="text-muted text-xs">
                            {new Date(b.check_in).toLocaleDateString("th-TH")} — {new Date(b.check_out).toLocaleDateString("th-TH")}
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${s.color}`}>
                          <Icon className="w-3 h-3" />
                          {s.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </motion.div>
        )}

        {/* Cats Tab */}
        {activeTab === "cats" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-heading">แมวของฉัน</h2>
              <Link
                href="/cats/new"
                className="bg-accent text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-accent-hover transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                เพิ่มแมว
              </Link>
            </div>

            {cats.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-border-light">
                <Cat className="w-10 h-10 text-muted-lighter mx-auto mb-3" />
                <p className="text-muted text-sm">ยังไม่มีโปรไฟล์แมว</p>
                <Link
                  href="/cats/new"
                  className="inline-block mt-3 bg-accent text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-accent-hover transition-colors"
                >
                  เพิ่มแมวตัวแรก
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cats.map((cat, index) => (
                  <Link
                    key={cat.id ?? `cat-${index}`}
                    href={`/cats/${cat.id}`}
                    className="bg-white rounded-2xl p-5 border border-border-light shadow-sm hover:shadow-md transition-shadow group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-accent-light flex items-center justify-center overflow-hidden">
                        {cat.photo_url ? (
                          <img src={cat.photo_url} alt={cat.name} className="w-full h-full object-cover" />
                        ) : (
                          <Cat className="w-6 h-6 text-accent" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-heading text-sm">{cat.name}</h3>
                          {cat.vaccinated && (
                            <ShieldCheck className="w-4 h-4 text-green-500" />
                          )}
                        </div>
                        <p className="text-muted text-xs mt-0.5">
                          {[cat.breed, cat.gender === "male" ? "ผู้" : "เมีย", cat.age ? `${cat.age} เดือน` : ""].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-lighter group-hover:text-accent transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ProfileForm user={user} />
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
}

function ProfileForm({ user }: { user: any }) {
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [lineId, setLineId] = useState(user.line_id || "");
  const [address, setAddress] = useState(user.address || "");
  const [emergency, setEmergency] = useState(user.emergency_contact || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { refreshUser } = useAuth();

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/api/profile", {
        name,
        phone,
        line_id: lineId,
        address,
        emergency_contact: emergency,
      });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      alert("บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-border-light shadow-sm max-w-lg">
      <h2 className="text-lg font-bold text-heading mb-4">ข้อมูลส่วนตัว</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">ชื่อ-นามสกุล</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
        </div>
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">อีเมล</label>
          <input value={user.email} disabled className="w-full bg-gray-50 border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-muted input-warm font-sans" />
        </div>
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">เบอร์โทร</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
        </div>
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">Line ID</label>
          <input value={lineId} onChange={(e) => setLineId(e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
        </div>
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">ที่อยู่</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans resize-none" />
        </div>
        <div>
          <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">ผู้ติดต่อฉุกเฉิน</label>
          <input value={emergency} onChange={(e) => setEmergency(e.target.value)} className="w-full bg-input-bg border border-border-light rounded-[10px] px-4 py-2.5 text-[13px] text-heading-dark input-warm font-sans" />
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-5 w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-full text-[13px] font-medium tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
      >
        {saving ? "กำลังบันทึก..." : saved ? "บันทึกแล้ว" : "บันทึก"}
      </button>
    </div>
  );
}
