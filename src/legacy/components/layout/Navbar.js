import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { Sparkles, Users, Globe, PlayCircle, ShieldCheck, Menu } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { Sidebar } from "./Sidebar";

export const Navbar = () => {
  const {
    currentUser,
    demoUsers,
    switchUser,
    setIsOnboardingOpen,
    setIsCopilotOpen,
  } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      data-testid="jarvint-navbar"
      className="sticky top-0 z-40 w-full border-b border-[#272E3F] bg-[#090A0F]/90 backdrop-blur-md"
    >
      <div className="flex h-16 items-center justify-between px-3 sm:px-6 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* Mobile menu trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                data-testid="mobile-menu-btn"
                className="md:hidden p-2 rounded-lg border border-[#272E3F] bg-[#121520] text-gray-200"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              data-testid="mobile-nav-drawer"
              className="w-72 bg-[#090A0F] border-r border-[#272E3F] p-0"
              onClick={() => setMobileOpen(false)}
            >
              <div className="pt-2">
                <Sidebar mobile />
              </div>
            </SheetContent>
          </Sheet>

          <Link
            to="/"
            data-testid="brand-logo-link"
            className="flex items-center gap-2 sm:gap-3 group min-w-0"
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all shrink-0">
              <span className="font-heading font-black text-lg sm:text-xl text-white tracking-wider">
                J
              </span>
              <div className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-base sm:text-xl tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                  JARVINT
                </span>
                <span className="hidden sm:inline rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-blue-400 border border-blue-500/20">
                  AI-NATIVE
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-[#94A3B8] font-medium tracking-tight truncate">
                {t.brand.subtagline}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <Button
            variant="outline"
            size="sm"
            data-testid="quick-onboarding-btn"
            onClick={() => setIsOnboardingOpen(true)}
            className="hidden lg:flex items-center gap-2 border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-xs text-gray-300 hover:text-white"
          >
            <PlayCircle className="h-3.5 w-3.5 text-cyan-400" />
            <span>{t.nav.restartOnboarding}</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                data-testid="profile-switcher-dropdown"
                className="flex items-center gap-1.5 border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-xs text-gray-200 px-2 sm:px-3"
              >
                <Users className="h-3.5 w-3.5 text-blue-400" />
                <span className="hidden md:inline font-medium truncate max-w-[120px]">
                  {currentUser?.name || "Faathir"}
                </span>
                <span className="text-[10px] text-blue-400 font-mono bg-blue-500/10 px-1 rounded hidden sm:inline">
                  Switch
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-64 bg-[#121520] border-[#272E3F] text-gray-200"
            >
              <DropdownMenuLabel className="text-xs text-gray-400 font-normal">
                {t.nav.switchProfile}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#272E3F]" />
              {demoUsers.map((user) => (
                <DropdownMenuItem
                  key={user.id}
                  data-testid={`switch-user-${user.id}`}
                  onClick={() => switchUser(user.id)}
                  className={`flex items-center gap-2 cursor-pointer text-xs py-2 px-2.5 focus:bg-[#1A1E2E] ${
                    currentUser?.id === user.id ? "bg-blue-600/15 text-blue-400 font-semibold" : ""
                  }`}
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover border border-[#272E3F]"
                  />
                  <div className="flex-1 overflow-hidden">
                    <div className="truncate text-white font-medium">{user.name}</div>
                    <div className="truncate text-[10px] text-gray-400">{user.current_role}</div>
                  </div>
                  {currentUser?.id === user.id && (
                    <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            data-testid="language-toggle-btn"
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-2 text-xs text-gray-300 hover:text-white hover:bg-[#121520] border border-[#272E3F]"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-mono font-semibold uppercase text-[11px]">
              {language === "id" ? "ID" : "EN"}
            </span>
          </Button>

          <Button
            data-testid="ask-jarvint-top-btn"
            onClick={() => setIsCopilotOpen(true)}
            className="relative flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold px-2.5 sm:px-3.5 py-2 rounded-lg shadow-lg shadow-blue-600/30 transition-all active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-cyan-200 animate-pulse" />
            <span className="hidden xs:inline">{t.nav.askJarvint}</span>
            <span className="inline xs:hidden">AI</span>
          </Button>

          <Link
            to="/profile"
            data-testid="nav-profile-avatar-link"
            className="hidden sm:flex items-center gap-2 pl-1"
          >
            <div className="relative">
              <img
                src={
                  currentUser?.avatar ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=srgb&fm=jpg&w=240&h=240&fit=crop&q=80"
                }
                alt={currentUser?.name || "Profile"}
                className="h-8 w-8 rounded-lg object-cover border border-blue-500/40"
              />
              <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-[#090A0F]" />
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};
