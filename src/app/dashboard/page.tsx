"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
// We will move these context files shortly
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import {
  Sparkles,
  Zap,
  Briefcase,
  Users2,
  Layers,
  Cpu,
  ArrowRight,
  Hammer,
  Rocket,
  BarChart3,
} from "lucide-react";
import Image from "next/image";

const StatCard = ({ icon: Icon, label, value, accent, testId }) => (
  <div
    data-testid={testId}
    className="jarvint-card p-4 hover:border-blue-500/40 transition-colors"
  >
    <div className="flex items-center justify-between mb-2">
      <span className="text-[11px] uppercase tracking-wider text-gray-400 font-mono font-semibold">
        {label}
      </span>
      <div className={`p-1.5 rounded-md ${accent}`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
    </div>
    <div className="font-heading text-3xl font-bold text-white">{value}</div>
  </div>
);

const greetingKey = (lang) => {
  const h = new Date().getHours();
  if (h < 12) return lang === "id" ? "Selamat Pagi" : "Good morning";
  if (h < 18) return lang === "id" ? "Selamat Siang" : "Good afternoon";
  return lang === "id" ? "Selamat Malam" : "Good evening";
};

export default function DashboardPage() {
  const { currentUser, setIsOnboardingOpen, triggerCopilotWithPrompt } = useAuth();
  const { t, language } = useLanguage();
  const [summary, setSummary] = useState(null);
  const [topJobs, setTopJobs] = useState([]);
  const [topBuilders, setTopBuilders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!currentUser?.id) return;
      try {
        setLoading(true);
        // Using relative URLs to hit the Next.js API Routes (which we will build soon)
        const [s, o, b] = await Promise.all([
          axios.get(`/api/intelligence/dashboard-summary?user_id=${currentUser.id}&language=${language}`),
          axios.get(`/api/opportunities?user_id=${currentUser.id}&language=${language}`),
          axios.get(`/api/profile/builders?current_user_id=${currentUser.id}&language=${language}`),
        ]);
        setSummary(s.data);
        setTopJobs((o.data || []).slice(0, 3));
        setTopBuilders((b.data || []).filter((u) => u.id !== currentUser.id).slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser, language]);

  const runKillerDemo = () => {
    triggerCopilotWithPrompt(
      language === "id"
        ? "Saya ingin membangun startup AI Cybersecurity. Bantu saya menemukan tim, peluang, dan skill yang dibutuhkan."
        : "I want to build an AI cybersecurity startup. Help me find the people, opportunities and skills I need."
    );
  };

  const name = currentUser?.name?.split(" ")[0] || "Builder";

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="dashboard-page">
      {/* Greeting Header */}
      <div className="reveal-up">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
              JARVINT Intelligence · Dashboard
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-white">
              {greetingKey(language)}, <span className="gradient-text-jarvint">{name}</span>
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {language === "id"
                ? "Ini adalah pusat kendali kecerdasan builder Anda hari ini."
                : "This is your builder intelligence command center."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              data-testid="dashboard-restart-onboarding"
              variant="outline"
              size="sm"
              onClick={() => setIsOnboardingOpen(true)}
              className="border-[#272E3F] bg-[#121520] text-gray-200 hover:bg-[#1A1E2E] text-xs"
            >
              <Cpu className="h-3.5 w-3.5 mr-1.5 text-cyan-400" />
              {language === "id" ? "Rekalibrasi Profil" : "Recalibrate Profile"}
            </Button>
          </div>
        </div>
      </div>

      {/* Killer Demo Banner */}
      <div
        data-testid="killer-demo-banner"
        className="relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-950/60 via-indigo-950/40 to-cyan-950/40 p-5 sm:p-6"
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-300 border border-blue-500/40 uppercase tracking-widest">
                Killer Demo Ready
              </span>
            </div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mb-1">
              {t.dashboard.killerDemoBannerTitle}
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
              {t.dashboard.killerDemoBannerDesc}
            </p>
          </div>
          <Button
            data-testid="run-killer-demo-btn"
            onClick={runKillerDemo}
            className="shrink-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-lg shadow-blue-500/30"
          >
            <Rocket className="h-4 w-4 mr-1.5 text-cyan-200" />
            {t.dashboard.runDemoBtn}
          </Button>
        </div>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Career Direction Card */}
        <div
          data-testid="career-direction-card"
          className="jarvint-card p-5 lg:col-span-1"
        >
          <p className="text-[11px] uppercase tracking-wider text-gray-400 font-mono font-semibold mb-2">
            {t.dashboard.careerDirection}
          </p>
          <h2 className="font-heading text-2xl font-bold text-white mb-3">
            {summary?.career_direction || "AI Security Engineer"}
          </h2>
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-xs text-gray-300 font-medium">
              {t.dashboard.profileStrength}
            </span>
            <span className="ml-auto font-mono text-sm font-bold text-cyan-400">
              {summary?.profile_strength || 87}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#272E3F] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
              style={{ width: `${summary?.profile_strength || 87}%` }}
            />
          </div>
          <div className="mt-4">
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-mono font-semibold mb-2">
              {t.dashboard.skillsHeadline}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(summary?.skills || currentUser?.skills || []).slice(0, 6).map((s) => (
                <span
                  key={s}
                  data-testid={`dashboard-skill-${s}`}
                  className="px-2 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-[11px] font-mono text-blue-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <StatCard
            testId="stat-research"
            icon={Layers}
            label={t.dashboard.stats.researchInsights}
            value={summary?.research_insights_count ?? 12}
            accent="bg-cyan-500/15 text-cyan-400"
          />
          <StatCard
            testId="stat-projects"
            icon={Hammer}
            label={t.dashboard.stats.activeProjects}
            value={summary?.active_projects_count ?? 3}
            accent="bg-orange-500/15 text-orange-400"
          />
          <StatCard
            testId="stat-communities"
            icon={Users2}
            label={t.dashboard.stats.communities}
            value={summary?.joined_communities_count ?? 4}
            accent="bg-purple-500/15 text-purple-400"
          />
          <StatCard
            testId="stat-jobs"
            icon={Briefcase}
            label={t.dashboard.stats.jobMatches}
            value={summary?.matched_jobs_count ?? 5}
            accent="bg-emerald-500/15 text-emerald-400"
          />
          <StatCard
            testId="stat-collaborators"
            icon={Users2}
            label={t.dashboard.stats.collaborators}
            value={summary?.potential_collaborators_count ?? 4}
            accent="bg-blue-500/15 text-blue-400"
          />
          <StatCard
            testId="stat-strength"
            icon={Sparkles}
            label={t.dashboard.profileStrength}
            value={`${summary?.profile_strength ?? 87}%`}
            accent="bg-yellow-500/15 text-yellow-400"
          />
        </div>
      </div>

      {/* Jarvint Insight */}
      <div
        data-testid="jarvint-insight-card"
        className="jarvint-border-gradient rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-start"
      >
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shrink-0">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-heading text-base font-bold text-white">
              {t.dashboard.jarvintInsightTitle}
            </h3>
            <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 border border-cyan-500/20">
              LIVE
            </span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            {summary?.jarvint_insight ||
              (language === "id"
                ? "Aktivitas Anda menunjukkan keselarasan kuat dengan AI Security & Autonomous Agents."
                : "Your activity strongly aligns with AI Security & Autonomous Agents.")}
          </p>
        </div>
        <Button
          data-testid="jarvint-insight-ask-btn"
          onClick={() => triggerCopilotWithPrompt(t.copilot.promptPositioning)}
          size="sm"
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs shrink-0"
        >
          <Zap className="h-3.5 w-3.5 mr-1.5" />
          {t.nav.askJarvint}
        </Button>
      </div>

      {/* Top Opportunities & Builders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Jobs */}
        <div className="jarvint-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-white">
              {t.dashboard.topOpportunities}
            </h3>
            <Link
              data-testid="dashboard-view-all-opportunities"
              href="/opportunities"
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono uppercase tracking-wider"
            >
              {t.dashboard.viewAll} →
            </Link>
          </div>
          <div className="space-y-3">
            {loading && (
              <div className="text-xs text-gray-400 py-4">
                {language === "id" ? "Memuat peluang..." : "Loading opportunities..."}
              </div>
            )}
            {!loading &&
              topJobs.map((job) => (
                <Link
                  key={job.id}
                  href="/opportunities"
                  data-testid={`dashboard-job-card-${job.id}`}
                  className="block p-3.5 rounded-lg border border-[#272E3F] bg-[#121520] hover:border-blue-500/40 hover:bg-[#1A1E2E] transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-heading text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                        {job.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                        {job.company} · {job.workplace_type}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                      {job.match_score}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(job.matched_skills || []).slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
          </div>
        </div>

        {/* Top Collaborators */}
        <div className="jarvint-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-white">
              {t.dashboard.topCollaborators}
            </h3>
            <Link
              data-testid="dashboard-view-all-builders"
              href="/discover"
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono uppercase tracking-wider"
            >
              {t.dashboard.viewAll} →
            </Link>
          </div>
          <div className="space-y-3">
            {loading && (
              <div className="text-xs text-gray-400 py-4">
                {language === "id" ? "Memuat builder..." : "Loading builders..."}
              </div>
            )}
            {!loading &&
              topBuilders.map((u) => (
                <Link
                  key={u.id}
                  href="/discover"
                  data-testid={`dashboard-builder-card-${u.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-[#272E3F] bg-[#121520] hover:border-blue-500/40 hover:bg-[#1A1E2E] transition-all group"
                >
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="h-11 w-11 rounded-lg object-cover border border-[#272E3F]"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">
                      {u.name}
                    </h4>
                    <p className="text-[11px] text-gray-400 truncate">
                      {u.headline}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                      {u.compatibility?.compatibility_score || 85}%
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-gray-400 group-hover:text-cyan-400 ml-auto mt-1 transition-colors" />
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
