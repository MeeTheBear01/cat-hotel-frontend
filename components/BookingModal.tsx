"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Cat, Loader2, Bed, Calendar } from "lucide-react";
import api from "@/lib/api";

type Room = {
  id: number;
  name: string;
  price: number;
  capacity?: number;
};

type CatItem = {
  ID: number;
  name: string;
  photo_url: string;
  breed: string;
};

type Props = {
  room: Room | null;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  onClose: () => void;
  onSubmit: (data: { catIds: number[]; checkIn: string; checkOut: string }) => Promise<void>;
};

export default function BookingModal({ room, defaultCheckIn, defaultCheckOut, onClose, onSubmit }: Props) {
  const router = useRouter();
  const [cats, setCats] = useState<CatItem[]>([]);
  const [selectedCatIds, setSelectedCatIds] = useState<number[]>([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [checkIn, setCheckIn] = useState(defaultCheckIn ?? "");
  const [checkOut, setCheckOut] = useState(defaultCheckOut ?? "");
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ cat?: string; checkIn?: string; checkOut?: string; general?: string }>({});

  useEffect(() => {
    if (!room) return;

    // Fetch cats
    api
      .get("/api/cats")
      .then((res) => setCats(res.data))
      .catch(() => setCats([]))
      .finally(() => setCatsLoading(false));

    // Fetch booked dates
    api
      .get(`/api/rooms/${room.id}/booked-dates`)
      .then((res) => setBookedDates(res.data || []))
      .catch(() => setBookedDates([]));
  }, [room]);

  if (!room) return null;

  const maxCats = room.capacity ?? 10;

  const toggleCat = (catId: number) => {
    setSelectedCatIds((prev) => {
      if (prev.includes(catId)) return prev.filter((id) => id !== catId);
      if (prev.length >= maxCats) return prev;
      return [...prev, catId];
    });
    if (errors.cat) setErrors((p) => ({ ...p, cat: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (selectedCatIds.length === 0) e.cat = "กรุณาเลือกแมวอย่างน้อย 1 ตัว";
    if (!checkIn) e.checkIn = "กรุณาเลือกวันเช็คอิน";
    if (!checkOut) e.checkOut = "กรุณาเลือกวันเช็คเอาต์";
    if (checkIn && checkOut && checkOut <= checkIn) e.checkOut = "วันเช็คเอาต์ต้องหลังเช็คอิน";
    
    // Final check for overlap
    if (checkIn && checkOut) {
      const hasOverlap = bookedDates.some(bd => bd >= checkIn && bd < checkOut);
      if (hasOverlap) e.general = "ไม่สามารถจองได้ เนื่องจากมีบางวันถูกจองเต็มแล้ว";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await onSubmit({ catIds: selectedCatIds, checkIn, checkOut });
    } catch (err: any) {
      const msg = err?.response?.data?.error || "เกิดข้อผิดพลาดในการจอง";
      setErrors(p => ({ ...p, general: msg }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 60, scale: 0.97 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white rounded-2xl p-6 md:p-8 w-full max-w-[460px] max-h-[90vh] overflow-y-auto shadow-[0_4px_32px_rgba(120,70,30,0.15)] border border-border-light"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-muted-lighter hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Room info */}
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border-light">
            <div className="w-11 h-11 rounded-xl bg-accent-light flex items-center justify-center">
              <Bed className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-heading text-[15px]">{room.name}</h3>
              <p className="text-accent text-[13px]">฿{room.price.toLocaleString()} / คืน</p>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-5">
            {/* Cat selection */}
            <div>
              <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                เลือกแมวที่จะเข้าพัก (สูงสุด {maxCats} ตัว)
              </label>
              {catsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-lighter" />
                </div>
              ) : cats.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-muted text-[13px] mb-2">ยังไม่มีข้อมูลแมว</p>
                  <a
                    href="/dashboard"
                    onClick={(e) => { e.preventDefault(); router.push("/dashboard"); }}
                    className="text-accent text-[13px] font-medium hover:underline"
                  >
                    เพิ่มแมวของคุณที่หน้าโปรไฟล์
                  </a>
                </div>
              ) : (
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {cats.map((cat, idx) => {
                    const selected = selectedCatIds.includes(cat.ID);
                    return (
                      <button
                        key={`cat-${cat.ID}-${idx}`}
                        type="button"
                        onClick={() => toggleCat(cat.ID)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-[10px] border transition-colors text-left ${
                          selected
                            ? "border-accent bg-accent-light/40"
                            : "border-border-light bg-input-bg hover:border-accent/30"
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-accent-light/60 flex items-center justify-center shrink-0 overflow-hidden">
                          {cat.photo_url ? (
                            <img
                              src={cat.photo_url}
                              alt={cat.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Cat className="w-4 h-4 text-accent" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-medium text-heading truncate">
                            {cat.name}
                          </p>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            selected ? "border-accent bg-accent" : "border-border"
                          }`}
                        >
                          {selected && (
                            <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 12 12" fill="none">
                              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.cat && (
                <p className="text-red-400 text-[11px] mt-1">{errors.cat}</p>
              )}
            </div>

            {/* Date Selection */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  เช็คอิน
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={checkIn}
                    onChange={(e) => {
                      setCheckIn(e.target.value);
                      if (errors.checkIn) setErrors((p) => ({ ...p, checkIn: undefined }));
                    }}
                    className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-3 py-2.5 text-[13px] text-heading-dark input-warm font-sans"
                  />
                </div>
                {errors.checkIn && (
                  <p className="text-red-400 text-[11px] mt-1">{errors.checkIn}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  เช็คเอาต์
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
                  <input
                    type="date"
                    min={checkIn || new Date().toISOString().split("T")[0]}
                    value={checkOut}
                    onChange={(e) => {
                      setCheckOut(e.target.value);
                      if (errors.checkOut) setErrors((p) => ({ ...p, checkOut: undefined }));
                    }}
                    className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-3 py-2.5 text-[13px] text-heading-dark input-warm font-sans"
                  />
                </div>
                {errors.checkOut && (
                  <p className="text-red-400 text-[11px] mt-1">{errors.checkOut}</p>
                )}
              </div>
            </div>

            {errors.general && (
              <p className="text-red-400 text-[11px] mt-1 text-center">{errors.general}</p>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || cats.length === 0}
            className="w-full mt-6 bg-accent hover:bg-accent-hover text-white py-3 rounded-full text-[13px] font-medium tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                กำลังดำเนินการ...
              </>
            ) : (
              "ยืนยันการจอง"
            )}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
