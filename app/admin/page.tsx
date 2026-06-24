"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import Navbar from "@/components/Navbar";
import {
  LayoutDashboard,
  Calendar,
  Bed,
  ClipboardList,
  Users,
  Cat,
  Utensils,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  LogIn,
  LogOut,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";

type Booking = {
  id: number;
  check_in: string;
  check_out: string;
  status: string;
  total_price: number;
  cat_count: number;
  same_room: boolean;
  notes: string;
  user: { id: number; name: string; email: string; phone: string };
  room: { id: number; name: string; price: number };
  cats: { cat: { id: number; name: string; breed: string; food_type: string; food_schedule: string } }[];
};

type DashboardData = {
  total_bookings: number;
  today_checkins: number;
  today_checkouts: number;
  total_revenue: number;
  available_rooms: number;
  total_rooms: number;
};

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: "รอชำระเงิน", color: "bg-yellow-100 text-yellow-700" },
  paid: { label: "ชำระแล้ว", color: "bg-blue-100 text-blue-700" },
  confirmed: { label: "ยืนยันแล้ว", color: "bg-green-100 text-green-700" },
  checked_in: { label: "เข้าพักแล้ว", color: "bg-purple-100 text-purple-700" },
  completed: { label: "เสร็จสิ้น", color: "bg-gray-100 text-gray-600" },
  cancelled: { label: "ยกเลิก", color: "bg-red-100 text-red-600" },
};

const nextStatus: Record<string, string> = {
  pending: "paid",
  paid: "confirmed",
  confirmed: "checked_in",
  checked_in: "completed",
};

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [foodSchedule, setFoodSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/");
      return;
    }
    if (user?.role === "admin") {
      loadData();
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, bookingsRes] = await Promise.all([
        api.get("/api/admin/dashboard"),
        api.get("/api/admin/bookings"),
      ]);
      setDashboard(dashRes.data);
      setBookings(bookingsRes.data || []);
    } catch { }
    finally { setLoading(false); }
  };

  const loadFoodSchedule = async () => {
    try {
      const res = await api.get("/api/admin/food-schedule");
      setFoodSchedule(res.data || []);
    } catch { }
  };

  const updateBookingStatus = async (id: number, status: string) => {
    try {
      await api.put(`/api/admin/bookings/${id}/status`, { status });
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    } catch { alert("อัปเดตไม่สำเร็จ"); }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  const tabs = [
    { key: "dashboard", label: "แดชบอร์ด", icon: LayoutDashboard },
    { key: "bookings", label: "การจอง", icon: ClipboardList },
    { key: "food", label: "ตารางอาหาร", icon: Utensils },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-heading mb-6">Admin Panel</h1>

          {/* Tabs */}
          <div className="flex gap-1 bg-white rounded-xl p-1 mb-6 border border-border-light shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  if (tab.key === "food") loadFoodSchedule();
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key ? "bg-accent text-white shadow-sm" : "text-muted hover:text-heading"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dashboard */}
          {activeTab === "dashboard" && dashboard && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <StatCard label="การจองทั้งหมด" value={dashboard.total_bookings} icon={ClipboardList} color="bg-blue-50 text-blue-600" />
              <StatCard label="เช็คอินวันนี้" value={dashboard.today_checkins} icon={LogIn} color="bg-green-50 text-green-600" />
              <StatCard label="เช็คเอาท์วันนี้" value={dashboard.today_checkouts} icon={LogOut} color="bg-orange-50 text-orange-600" />
              <StatCard label="รายได้รวม" value={`฿${dashboard.total_revenue.toLocaleString()}`} icon={FileText} color="bg-purple-50 text-purple-600" />
              <StatCard label="ห้องว่าง" value={`${dashboard.available_rooms}/${dashboard.total_rooms}`} icon={Bed} color="bg-yellow-50 text-yellow-600" />
            </div>
          )}

          {/* Bookings */}
          {activeTab === "bookings" && (
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <p className="text-muted text-center py-10">ยังไม่มีการจอง</p>
              ) : (
                bookings.map((b) => {
                  const s = statusMap[b.status] || statusMap.pending;
                  const ns = nextStatus[b.status];
                  return (
                    <div key={b.id} className="bg-white rounded-xl p-5 border border-border-light shadow-sm">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-heading text-sm">#{b.id}</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${s.color}`}>{s.label}</span>
                          </div>
                          <p className="text-heading-dark text-sm">{b.room.name} — {b.user.name} ({b.user.email})</p>
                          <p className="text-muted text-xs mt-1">
                            {new Date(b.check_in).toLocaleDateString("th-TH")} → {new Date(b.check_out).toLocaleDateString("th-TH")}
                          </p>
                          <p className="text-muted text-xs mt-0.5">
                            แมว: {b.cats.map((c) => c.cat.name).join(", ")} | ฿{b.total_price.toLocaleString()}
                          </p>
                          {b.notes && <p className="text-muted text-xs mt-0.5">หมายเหตุ: {b.notes}</p>}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {ns && (
                            <button
                              onClick={() => updateBookingStatus(b.id, ns)}
                              className="text-[11px] bg-accent text-white px-3 py-1.5 rounded-lg hover:bg-accent-hover transition-colors"
                            >
                              {ns === "paid" && "ยืนยันชำระแล้ว"}
                              {ns === "confirmed" && "ยืนยันการจอง"}
                              {ns === "checked_in" && "เช็คอิน"}
                              {ns === "completed" && "เช็คเอาท์"}
                            </button>
                          )}
                          {b.status !== "cancelled" && b.status !== "completed" && (
                            <button
                              onClick={() => updateBookingStatus(b.id, "cancelled")}
                              className="text-[11px] bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
                            >
                              ยกเลิก
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Food Schedule */}
          {activeTab === "food" && (
            <div className="space-y-3">
              {foodSchedule.length === 0 ? (
                <p className="text-muted text-center py-10">ไม่มีแมวที่เข้าพักอยู่ตอนนี้</p>
              ) : (
                foodSchedule.map((f: any, i: number) => (
                  <div key={i} className="bg-white rounded-xl p-5 border border-border-light shadow-sm flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                      <Utensils className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-heading text-sm">{f.cat_name}</p>
                      <p className="text-muted text-xs">อาหาร: {f.food_type || "-"} | เวลา: {f.food_schedule || "-"} | ห้อง #{f.room_id}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: any; icon: any; color: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-border-light shadow-sm">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-heading">{value}</p>
      <p className="text-muted text-xs mt-0.5">{label}</p>
    </div>
  );
}
