"use client";

import React, { useEffect, useRef, useState, use, Suspense } from "react";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { CheckCircle2, Sparkles, ArrowRight, RefreshCw, AlertTriangle } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { language } = useLanguage();
  const router = useRouter();
  const [status, setStatus] = useState("pending");
  const [record, setRecord] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const pollCountRef = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;
    if (!sessionId) {
      setError("missing_session");
      return;
    }
    const poll = async () => {
      if (cancelledRef.current) return;
      try {
        const res = await axios.get(`/api/payments/status/${sessionId}`);
        if (cancelledRef.current) return;
        setRecord(res.data);
        setStatus(res.data.payment_status);
        if (res.data.payment_status === "paid") return;
      } catch (err) {
        if (cancelledRef.current) return;
        setError("status_error");
        return;
      }
      pollCountRef.current += 1;
      if (pollCountRef.current > 15) {
        setError("timeout");
        return;
      }
      timerRef.current = setTimeout(poll, 2000);
    };
    poll();
    return () => {
      cancelledRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [sessionId]);

  const paid = status === "paid";

  return (
    <div
      className="min-h-screen bg-[#090A0F] text-white flex items-center justify-center p-6"
      data-testid="payment-success-page"
    >
      <div className="jarvint-card p-8 max-w-md w-full text-center">
        {paid ? (
          <>
            <div className="mx-auto mb-4 p-4 rounded-full bg-emerald-500/15 border border-emerald-500/40 w-fit">
              <CheckCircle2 className="h-10 w-10 text-emerald-400" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-white mb-2">
              {language === "id" ? "Pembayaran Berhasil!" : "Payment Successful!"}
            </h1>
            <p className="text-sm text-gray-300 mb-4">
              {record?.purpose === "donation"
                ? language === "id"
                  ? `Terima kasih atas donasi $${record?.amount} Anda!`
                  : `Thank you for your $${record?.amount} donation!`
                : language === "id"
                ? "Course telah dibuka. Anda bisa mulai belajar sekarang."
                : "The course is now unlocked. Start learning!"}
            </p>
            <Button
              data-testid="return-learn-btn"
              onClick={() => router.push("/learn")}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs w-full"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {language === "id" ? "Kembali ke Learn" : "Back to Learn"}
              <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </>
        ) : error ? (
          <>
            <div className="mx-auto mb-4 p-4 rounded-full bg-orange-500/15 border border-orange-500/40 w-fit">
              <AlertTriangle className="h-10 w-10 text-orange-400" />
            </div>
            <h1 className="font-heading text-xl font-bold text-white mb-2">
              {error === "missing_session"
                ? language === "id"
                  ? "Sesi Pembayaran Tidak Ditemukan"
                  : "Payment Session Missing"
                : error === "timeout"
                ? language === "id"
                  ? "Konfirmasi Membutuhkan Waktu Lebih Lama"
                  : "Confirmation is Taking Longer than Usual"
                : language === "id"
                ? "Gagal Memeriksa Status"
                : "Failed to Fetch Status"}
            </h1>
            <p className="text-xs text-gray-400 mb-4">
              {language === "id"
                ? "Silakan kembali ke Learn atau hubungi tim jika biaya sudah terdebet."
                : "Please return to Learn or contact support if you were charged."}
            </p>
            <Button
              data-testid="return-learn-error-btn"
              onClick={() => router.push("/learn")}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs w-full"
            >
              {language === "id" ? "Kembali ke Learn" : "Back to Learn"}
            </Button>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 p-4 rounded-full bg-blue-500/15 border border-blue-500/40 w-fit">
              <RefreshCw className="h-10 w-10 text-blue-400 animate-spin" />
            </div>
            <h1 className="font-heading text-xl font-bold text-white mb-2">
              {language === "id" ? "Mengonfirmasi pembayaran..." : "Confirming your payment..."}
            </h1>
            <p className="text-xs text-gray-400">Session: {sessionId?.slice(0, 20)}...</p>
          </>
        )}
      </div>
    </div>
  );
}


export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
