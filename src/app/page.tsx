"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const { t, language } = useLanguage();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#090A0F] text-white flex flex-col items-center justify-center p-6" data-testid="landing-page">
      <div className="max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500">
            <span className="font-heading font-black text-xl text-white">J</span>
          </div>
          <span className="font-heading font-extrabold text-3xl tracking-tight text-white">
            JARVINT
          </span>
        </div>
        <h1 className="font-heading text-4xl sm:text-6xl font-bold gradient-text-jarvint mb-4">
          {t.brand.tagline}
        </h1>
        <p className="text-sm sm:text-lg text-gray-300 max-w-2xl mx-auto">
          {t.brand.subtagline}
        </p>
        <p className="text-xs text-cyan-400 font-mono mt-4 uppercase tracking-widest">
          {language === "id"
            ? "Kecerdasan builder yang memahami identitas teknis Anda"
            : "Builder intelligence that understands your technical identity"}
        </p>

        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Button
            data-testid="landing-enter-btn"
            onClick={() => router.push("/dashboard")}
            className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm px-6 py-2.5"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {language === "id" ? "Buka Dashboard Builder" : "Enter Builder Dashboard"}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
          <Button
            data-testid="landing-signin-btn"
            onClick={() => router.push("/login")}
            variant="outline"
            className="border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-gray-200 text-sm px-6 py-2.5"
          >
            {language === "id" ? "Masuk Manual" : "Sign In Manually"}
          </Button>
        </div>
      </div>
    </div>
  );
}
