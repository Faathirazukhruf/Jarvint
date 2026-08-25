"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Input } from "@/legacy/components/ui/input";
import { Search, MapPin, Sparkles, UserPlus, Hammer } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

const ROLE_FILTERS = ["All", "AI", "Security", "Backend", "Fullstack", "Web3", "Design", "Data"];
const SKILL_FILTERS = ["All", "Python", "Rust", "React", "TypeScript", "Solidity", "AI Agents"];

export default function DiscoverPage() {
  const { currentUser, triggerCopilotWithPrompt } = useAuth();
  const { t, language } = useLanguage();
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [skillFilter, setSkillFilter] = useState("All");
  const [connected, setConnected] = useState({});

  const loadBuilders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        current_user_id: currentUser?.id || "user-faathir",
        language,
      });
      if (search) params.append("search", search);
      if (roleFilter !== "All") params.append("role", roleFilter);
      if (skillFilter !== "All") params.append("skill", skillFilter);
      
      // Hit local Next.js API
      const res = await axios.get(`/api/profile/builders?${params}`);
      const filtered = (res.data || []).filter((u) => u.id !== currentUser?.id);
      setBuilders(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id) loadBuilders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, roleFilter, skillFilter, language]);

  const connect = (user) => {
    setConnected((prev) => ({ ...prev, [user.id]: true }));
    toast.success(
      language === "id"
        ? `Anda terhubung dengan ${user.name}!`
        : `You are now connected with ${user.name}!`
    );
  };

  const inviteToProject = (user) => {
    triggerCopilotWithPrompt(
      language === "id"
        ? `Bantu saya mengundang ${user.name} untuk bergabung ke proyek AI Cyber Defense.`
        : `Help me invite ${user.name} to join my AI Cyber Defense project.`
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="discover-page">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
            Jarvint People Intelligence
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            {t.discover.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1 max-w-2xl">{t.discover.subtitle}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="jarvint-card p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadBuilders();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              data-testid="discover-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.discover.searchPlaceholder}
              className="pl-9 bg-[#0F121C] border-[#272E3F] text-white text-sm h-10"
            />
          </div>
          <Button
            data-testid="discover-search-btn"
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs h-10 px-4"
          >
            Search
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mr-2">
            {t.discover.filterRole}:
          </span>
          {ROLE_FILTERS.map((r) => (
            <button
              key={r}
              data-testid={`discover-role-filter-${r}`}
              onClick={() => setRoleFilter(r)}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                roleFilter === r
                  ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                  : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mr-2">
            {t.discover.filterSkill}:
          </span>
          {SKILL_FILTERS.map((s) => (
            <button
              key={s}
              data-testid={`discover-skill-filter-${s}`}
              onClick={() => setSkillFilter(s)}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                skillFilter === s
                  ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                  : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Builders grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading && (
          <div className="col-span-full text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Menyintesis calon kolaborator..." : "Synthesizing collaborators..."}
          </div>
        )}
        {!loading && builders.length === 0 && (
          <div className="col-span-full text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Tidak ada builder yang cocok." : "No matching builders found."}
          </div>
        )}
        {!loading &&
          builders.map((u) => (
            <div
              key={u.id}
              data-testid={`builder-card-${u.id}`}
              className="jarvint-card p-5 hover:border-blue-500/40 transition-all group flex flex-col"
            >
              <div className="flex items-start gap-3 mb-3">
<img
                  src={u.avatar}
                  alt={u.name}
                  className="h-14 w-14 rounded-xl object-cover border border-[#272E3F]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading text-base font-bold text-white truncate">
                    {u.name}
                  </h3>
                  <p className="text-[11px] text-gray-400 truncate">{u.headline}</p>
                  <div className="flex items-center gap-1 text-[10px] text-gray-500 font-mono mt-1">
                    <MapPin className="h-3 w-3" />
                    <span className="truncate">{u.location}</span>
                  </div>
                </div>
              </div>

              {/* Compatibility */}
              <div className="p-3 rounded-lg border border-cyan-500/25 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-mono font-semibold text-cyan-400">
                    {t.discover.compatibilityScore}
                  </span>
                  <span className="font-mono font-bold text-cyan-300 text-lg">
                    {u.compatibility?.compatibility_score || 85}%
                  </span>
                </div>
                <p className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-semibold mb-1">
                  {t.discover.whyCompatible}
                </p>
                <ul className="space-y-0.5">
                  {(u.compatibility?.reasons || []).slice(0, 2).map((r, idx) => (
                    <li key={idx} className="text-[11px] text-gray-300 leading-snug">
                      ✓ {r}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Currently Building */}
              {u.currently_building && (
                <div className="mb-3">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-semibold mb-1">
                    {t.dashboard.currentlyBuilding}
                  </p>
                  <p className="text-xs text-gray-200 leading-snug">
                    {u.currently_building}
                  </p>
                </div>
              )}

              {/* Skills */}
              <div className="flex flex-wrap gap-1 mb-4">
                {(u.skills || []).slice(0, 4).map((s) => (
                  <span
                    key={s}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                  >
                    {s}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-auto">
                <Button
                  data-testid={`connect-btn-${u.id}`}
                  size="sm"
                  onClick={() => connect(u)}
                  disabled={connected[u.id]}
                  className={`flex-1 text-xs ${
                    connected[u.id]
                      ? "bg-emerald-600/30 text-emerald-300 border border-emerald-500/40"
                      : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                  {connected[u.id] ? t.discover.connected : t.discover.connectBtn}
                </Button>
                <Button
                  data-testid={`invite-btn-${u.id}`}
                  size="sm"
                  variant="outline"
                  onClick={() => inviteToProject(u)}
                  className="border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-gray-200 text-xs"
                >
                  <Hammer className="h-3.5 w-3.5 mr-1 text-cyan-400" />
                  {t.discover.inviteBtn}
                </Button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

