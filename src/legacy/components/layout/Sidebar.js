import React from "react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Compass,
  Users2,
  Briefcase,
  Hammer,
  User,
  Sparkles,
  Layers,
  Shield,
  Rss,
  GraduationCap,
} from "lucide-react";

export const Sidebar = ({ mobile = false }) => {
  const { t } = useLanguage();
  const { setIsCopilotOpen } = useAuth();

  const navItems = [
    {
      to: "/",
      label: t.nav.home,
      icon: LayoutDashboard,
      testId: "sidebar-nav-home",
    },
    {
      to: "/feed",
      label: t.nav.feed,
      icon: Rss,
      testId: "sidebar-nav-feed",
      badge: "NEW",
    },
    {
      to: "/learn",
      label: t.nav.learn,
      icon: GraduationCap,
      testId: "sidebar-nav-learn",
      badge: "XP",
    },
    {
      to: "/discover",
      label: t.nav.discover,
      icon: Compass,
      testId: "sidebar-nav-discover",
    },
    {
      to: "/communities",
      label: t.nav.communities,
      icon: Users2,
      testId: "sidebar-nav-communities",
    },
    {
      to: "/opportunities",
      label: t.nav.opportunities,
      icon: Briefcase,
      testId: "sidebar-nav-opportunities",
    },
    {
      to: "/build-together",
      label: t.nav.buildTogether,
      icon: Hammer,
      testId: "sidebar-nav-build-together",
      badge: "HOT",
    },
    {
      to: "/profile",
      label: t.nav.profile,
      icon: User,
      testId: "sidebar-nav-profile",
    },
  ];

  return (
    <aside
      data-testid="jarvint-sidebar"
      className={`w-64 flex-shrink-0 border-r border-[#272E3F] bg-[#090A0F] flex flex-col justify-between p-4 min-h-[calc(100vh-4rem)] ${
        mobile ? "flex" : "hidden md:flex"
      }`}
    >
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-gray-500 font-semibold mb-2">
            Navigation
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-testid={item.testId}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/20 to-cyan-500/10 text-white border border-blue-500/30 shadow-sm shadow-blue-500/10 font-semibold"
                        : "text-gray-400 hover:text-gray-200 hover:bg-[#121520]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            isActive
                              ? "text-cyan-400"
                              : "text-gray-400 group-hover:text-gray-200"
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="rounded bg-gradient-to-r from-orange-500/20 to-red-500/20 px-1.5 py-0.5 text-[9px] font-mono font-bold text-orange-400 border border-orange-500/30">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div
          data-testid="sidebar-intelligence-banner"
          onClick={() => setIsCopilotOpen(true)}
          className="p-3.5 rounded-xl border border-blue-500/30 bg-gradient-to-br from-[#121520] via-[#1A1E2E] to-blue-950/40 cursor-pointer hover:border-blue-400/50 transition-all group"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1 rounded-md bg-blue-500/20 text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-semibold text-white font-heading">
              Jarvint Intelligence
            </span>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed mb-2.5">
            {t.copilot.subtitle}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-semibold group-hover:translate-x-0.5 transition-transform">
            <span>{t.nav.askJarvint}</span>
            <span>&rarr;</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-4 border-t border-[#272E3F]">
        <div className="flex items-center justify-between text-[11px] text-gray-400 px-2">
          <div className="flex items-center gap-1.5 font-medium">
            <Shield className="h-3.5 w-3.5 text-blue-400" />
            <span>Jarvint Pro Tier</span>
          </div>
          <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 border border-cyan-500/20">
            ACTIVE
          </span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#121520] border border-[#272E3F] text-[10px] text-gray-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-purple-400" />
            <span>Recruiter & Teams</span>
          </div>
          <span className="text-gray-500 font-mono text-[9px]">Preview</span>
        </div>
      </div>
    </aside>
  );
};