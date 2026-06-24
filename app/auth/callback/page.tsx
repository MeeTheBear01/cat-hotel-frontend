"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth, User } from "@/lib/auth";
import { motion } from "framer-motion";
import { PawPrint, Loader2, AlertCircle } from "lucide-react";

const errorMessages: Record<string, string> = {
  invalid_state: "เกิดข้อผิดพลาดด้านความปลอดภัย กรุณาลองใหม่",
  email_required: "ไม่พบอีเมลจากบัญชี กรุณาตรวจสอบการตั้งค่าบัญชี",
  oauth_failed: "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่",
  server_error: "เกิดข้อผิดพลาดของเซิร์ฟเวอร์ กรุณาลองใหม่",
};

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { handleOAuthCallback } = useAuth();
  const [errorKey, setErrorKey] = useState<string | null>(null);

  useEffect(() => {
    const error = searchParams.get("error");
    if (error) {
      setErrorKey(error);
      return;
    }

    const token = searchParams.get("token");
    const userParam = searchParams.get("user");

    if (token && userParam) {
      try {
        const userData: User = JSON.parse(decodeURIComponent(userParam));
        handleOAuthCallback(token, userData);
        window.history.replaceState({}, "", "/auth/callback");
        router.push("/dashboard");
      } catch {
        setErrorKey("oauth_failed");
      }
    } else {
      setErrorKey("oauth_failed");
    }
  }, [searchParams, handleOAuthCallback, router]);

  if (errorKey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-8 w-full max-w-[380px] shadow-[0_4px_32px_rgba(120,70,30,0.12)] border border-border-light text-center"
        >
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7 text-red-500" />
          </div>
          <h2 className="font-serif text-xl font-bold text-heading mb-2">
            เข้าสู่ระบบไม่สำเร็จ
          </h2>
          <p className="text-muted text-sm mb-6">
            {errorMessages[errorKey] || errorMessages.oauth_failed}
          </p>
          <button
            onClick={() => router.push("/login")}
            className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-full text-[13px] font-medium tracking-wide transition-colors"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-8 w-full max-w-[380px] shadow-[0_4px_32px_rgba(120,70,30,0.12)] border border-border-light text-center"
      >
        <div className="w-14 h-14 bg-accent-light rounded-full flex items-center justify-center mx-auto mb-3">
          <PawPrint className="w-7 h-7 text-accent" />
        </div>
        <Loader2 className="w-6 h-6 text-accent animate-spin mx-auto mb-3" />
        <p className="text-muted text-sm">กำลังเข้าสู่ระบบ...</p>
      </motion.div>
    </div>
  );
}

export default function AuthCallback() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-[#fef7f0] to-[#fdf4eb] flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
