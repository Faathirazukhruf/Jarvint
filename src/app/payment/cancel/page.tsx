"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  const { language } = useLanguage();
  return (
    <div
      className="min-h-screen bg-[#090A0F] text-white flex items-center justify-center p-6"
      data-testid="payment-cancel-page"
    >
      <div className="jarvint-card p-8 max-w-md w-full text-center">
        <div className="mx-auto mb-4 p-4 rounded-full bg-orange-500/15 border border-orange-500/40 w-fit">
          <XCircle className="h-10 w-10 text-orange-400" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-white mb-2">
          {language === "id" ? "Pembayaran Dibatalkan" : "Payment Cancelled"}
        </h1>
        <p className="text-sm text-gray-300 mb-4">
          {language === "id"
            ? "Tidak ada biaya yang dikenakan. Anda bisa coba lagi kapan saja."
            : "No charges were made. You can try again anytime."}
        </p>
        <Link href="/learn">
          <Button
            data-testid="cancel-return-learn-btn"
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs w-full"
          >
            {language === "id" ? "Kembali ke Learn" : "Back to Learn"}
          </Button>
        </Link>
      </div>
    </div>
  );
}
