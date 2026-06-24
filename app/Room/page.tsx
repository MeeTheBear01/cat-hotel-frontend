"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import RoomCard from "@/components/RoomCard";
import BookingModal from "@/components/BookingModal";
import Toast, { ToastData } from "@/components/Toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Room = {
  id: number;
  name: string;
  description: string;
  price: number;
  image_urls: string[];
};

export default function RoomPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [toastId, setToastId] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [catCount, setCatCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const addToast = useCallback(
    (type: "success" | "error", message: string) => {
      const id = toastId;
      setToastId((p) => p + 1);
      setToasts((p) => [...p, { id, type, message }]);
    },
    [toastId]
  );

  const removeToast = useCallback((id: number) => {
    setToasts((p) => p.filter((t) => t.id !== id));
  }, []);

  const handleSearch = async () => {
    if (!checkIn || !checkOut) {
      addToast("error", "กรุณาเลือกวันเช็คอินและเช็คเอาต์");
      return;
    }
    if (checkOut <= checkIn) {
      addToast("error", "วันเช็คเอาต์ต้องหลังเช็คอิน");
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`/api/rooms?check_in=${checkIn}&check_out=${checkOut}`);
      setRooms(res.data || []);
      setHasSearched(true);
      if (res.data.length === 0) {
        addToast("error", "ขออภัย ไม่มีห้องว่างในช่วงเวลาที่เลือก");
      }
    } catch {
      addToast("error", "ไม่สามารถดึงข้อมูลห้องพักได้");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (roomId: number) => {
    const room = rooms.find((r) => r.id === roomId);
    if (room) {
      setSelectedRoom(room);
    }
  };

  const handleSubmit = async (data: { catIds: number[]; checkIn: string; checkOut: string }) => {
    if (!selectedRoom) return;
    try {
      const res = await api.post("/api/bookings/checkout", {
        room_id: selectedRoom.id,
        check_in: data.checkIn,
        check_out: data.checkOut,
        cat_ids: data.catIds,
      });
      window.location.href = res.data.url;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      addToast("error", msg ?? "เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่");
      setSelectedRoom(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb]">
      <Navbar />

      {/* Header */}
      <section className="pt-24 pb-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold text-heading-dark mb-4"
          >
            ค้นหาห้องพัก
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg text-muted-dark max-w-2xl mx-auto"
          >
            เลือกวันเข้าพักเพื่อตรวจสอบห้องว่าง
          </motion.p>
        </div>
      </section>

      {/* Search Card */}
      <section className="pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_4px_32px_rgba(120,70,30,0.10)] border border-border-light"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  เช็คอิน
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-3 py-2.5 border border-border-light rounded-[10px] text-[13px] text-heading-dark bg-input-bg input-warm font-sans"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  เช็คเอาต์
                </label>
                <input
                  type="date"
                  min={checkIn || new Date().toISOString().split("T")[0]}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2.5 border border-border-light rounded-[10px] text-[13px] text-heading-dark bg-input-bg input-warm font-sans"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  จำนวนแมว
                </label>
                <select
                  value={catCount}
                  onChange={(e) => setCatCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 border border-border-light rounded-[10px] text-[13px] text-heading-dark bg-input-bg input-warm font-sans"
                >
                  <option value={1}>1 ตัว</option>
                  <option value={2}>2 ตัว</option>
                  <option value={3}>3 ตัว</option>
                  <option value={4}>4 ตัว</option>
                </select>
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-[150px] flex items-center justify-center gap-1.5 bg-accent hover:bg-accent-hover text-white rounded-[10px] text-[14px] font-medium transition-all whitespace-nowrap disabled:opacity-50 h-[42px]"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-full">ค้นหาห้องว่าง</div>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Rooms Grid */}
      <section id="rooms" className="pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {!hasSearched ? (
            <div className="text-center py-20 opacity-40">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted" />
              <p className="text-muted font-medium">ระบุวันเช็คอินและเช็คเอาต์เพื่อดูห้องว่าง</p>
            </div>
          ) : rooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, index) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  index={index}
                  onBook={handleBook}
                  checkIn={checkIn}
                  checkOut={checkOut}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted">ไม่พบห้องว่างในช่วงวันที่เลือก กรุณาลองเปลี่ยนวันที่ใหม่</p>
            </div>
          )}
        </div>
      </section>

      <Footer />

      {selectedRoom && (
        <BookingModal
          room={selectedRoom}
          defaultCheckIn={checkIn}
          defaultCheckOut={checkOut}
          onClose={() => setSelectedRoom(null)}
          onSubmit={handleSubmit}
        />
      )}

      {/* Toasts */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}