"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";
import { PawPrint, Mail, Lock, User, Phone, Loader2 } from "lucide-react";
import { API_BASE } from "@/lib/api";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password, phone);
      } else {
        await login(email, password);
      }
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err.response?.data?.error || "เกิดข้อผิดพลาด กรุณาลองใหม่";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl p-8 md:p-10 w-full max-w-[420px] shadow-[0_4px_32px_rgba(120,70,30,0.12)] border border-border-light"
      >
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-accent-light rounded-full flex items-center justify-center mx-auto mb-3">
            <PawPrint className="w-7 h-7 text-accent" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-heading">
            {isRegister ? "สร้างบัญชี" : "เข้าสู่ระบบ"}
          </h1>
          <p className="text-muted text-sm mt-1">
            {isRegister ? "สร้างบัญชีเพื่อจองที่พักให้น้องแมว" : "ยินดีต้อนรับกลับ"}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  ชื่อ-นามสกุล
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="ชื่อ-นามสกุล"
                    className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-heading-dark placeholder:text-muted-lighter/50 input-warm font-sans"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
                  เบอร์โทร
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-heading-dark placeholder:text-muted-lighter/50 input-warm font-sans"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
              อีเมล
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@example.com"
                className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-heading-dark placeholder:text-muted-lighter/50 input-warm font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] tracking-[1px] uppercase text-muted-lighter mb-1.5 font-medium">
              รหัสผ่าน
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-lighter" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full bg-input-bg border border-border-light rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-heading-dark placeholder:text-muted-lighter/50 input-warm font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-full text-[13px] font-medium tracking-wide flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                กำลังดำเนินการ...
              </>
            ) : (
              isRegister ? "สร้างบัญชี" : "เข้าสู่ระบบ"
            )}
          </button>
        </form>

        <div className="flex items-center gap-3 mt-5">
          <div className="flex-1 h-px bg-border-light" />
          <span className="text-[11px] text-muted-lighter tracking-wide">หรือ</span>
          <div className="flex-1 h-px bg-border-light" />
        </div>

        <div className="flex flex-col gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => { window.location.href = `${API_BASE}/api/auth/google`; }}
            className="w-full flex items-center justify-center gap-2.5 bg-white border border-border-light hover:bg-gray-50 py-2.5 rounded-full text-[13px] font-medium text-heading transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            เข้าสู่ระบบด้วย Google
          </button>

          <button
            type="button"
            onClick={() => { window.location.href = `${API_BASE}/api/auth/facebook`; }}
            className="w-full flex items-center justify-center gap-2.5 bg-[#1877F2] hover:bg-[#166FE5] py-2.5 rounded-full text-[13px] font-medium text-white transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            เข้าสู่ระบบด้วย Facebook
          </button>
        </div>

        <div className="mt-5 text-center">
          <button
            onClick={() => { setIsRegister(!isRegister); setError(""); }}
            className="text-[13px] text-muted hover:text-accent transition-colors"
          >
            {isRegister ? "มีบัญชีอยู่แล้ว? " : "ยังไม่มีบัญชี? "}
            <span className="text-accent font-medium underline">
              {isRegister ? "เข้าสู่ระบบ" : "สร้างบัญชี"}
            </span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
