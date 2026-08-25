"use client";

import React from "react";
import { AuthProvider } from "@/legacy/context/AuthContext";
import { LanguageProvider } from "@/legacy/context/LanguageContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </LanguageProvider>
  );
}
