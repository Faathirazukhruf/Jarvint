/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Input } from "@/legacy/components/ui/input";
import { Textarea } from "@/legacy/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/legacy/components/ui/dialog";
import { Hammer, Sparkles, Users2, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

const statusStyles = {
  Building: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Ideation: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  Beta: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Recruiting: "bg-orange-500/15 text-orange-300 border-orange-500/30",
};

export default function BuildTogetherPage() {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: "AI Cyber Defense",
    tagline: "Autonomous vulnerability detection & real-time threat neutralization platform",
    description:
      "Multi-agent AI harness that continuously probes web APIs for OWASP Top 10 vulnerabilities and LLM prompt injection vectors before malicious actors do.",
    looking_for_roles: "AI Engineer, Security Researcher, Frontend Engineer",
    skills_needed: "Python, AI Agents, Cybersecurity, FastAPI, React",
    category: "AI Security",
    status: "Building",
  });

  const load = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/projects`);
      setProjects(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submitCreate = async () => {
    if (!form.title.trim() || !form.description.trim() || !form.looking_for_roles.trim()) {
      toast.error(
        language === "id"
          ? "Judul, deskripsi, dan peran yang dicari wajib diisi."
          : "Title, description, and looking-for roles are required."
      );
      return;
    }
    try {
      setCreating(true);
      const payload = {
        creator_id: currentUser?.id || "user-faathir",
        title: form.title,
        tagline: form.tagline,
        description: form.description,
        category: form.category,
        status: form.status,
        team_max: 4,
        looking_for_roles: form.looking_for_roles.split(",").map((r) => r.trim()).filter(Boolean),
        skills_needed: form.skills_needed.split(",").map((s) => s.trim()).filter(Boolean),
      };
      const res = await axios.post(`/api/projects`, payload);
      toast.success(
        language === "id"
          ? "Proyek dipublikasikan! AI project match sedang berjalan..."
          : "Project published! AI project matching is now running..."
      );
      setShowCreate(false);
      await load();
      // Navigate to project detail
      setTimeout(() => router.push(`/build-together/${res.data.id}`), 500);
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="build-together-page">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
            Jarvint Team Formation Engine
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            {t.buildTogether.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1 max-w-2xl">{t.buildTogether.subtitle}</p>
        </div>
        <Button
          data-testid="create-project-btn"
          onClick={() => setShowCreate(true)}
          className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold shadow-lg shadow-blue-500/30"
        >
          <Hammer className="h-3.5 w-3.5 mr-1.5" />
          {t.buildTogether.createProjectBtn}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {loading && (
          <div className="col-span-full text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Memuat proyek..." : "Loading projects..."}
          </div>
        )}
        {!loading &&
          projects.map((p) => (
            <Link
              key={p.id}
              href={`/build-together/${p.id}`}
              data-testid={`project-card-${p.id}`}
              className="jarvint-card p-5 hover:border-blue-500/40 transition-all group flex flex-col"
            >
              <div className="flex items-start justify-between mb-2 gap-3">
                <div>
                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs text-gray-300 leading-snug mt-1">{p.tagline}</p>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-mono px-2 py-1 rounded border ${
                    statusStyles[p.status] || statusStyles.Building
                  }`}
                >
                  {t.buildTogether.status[p.status?.toLowerCase()] || p.status}
                </span>
              </div>

              <p className="text-[11px] text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                {(language === "id" && p.description_id) || p.description}
              </p>

              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1 text-[11px] text-gray-300">
                  <Users2 className="h-3.5 w-3.5 text-blue-400" />
                  <span className="font-mono font-semibold">
                    {p.team_current}/{p.team_max}
                  </span>
                  <span className="text-gray-500">{t.buildTogether.members}</span>
                </div>
                <div className="flex -space-x-2">
                  {(p.members || []).slice(0, 4).map((m: any) => (
                    <img key={m.user_id} src={m.avatar}
                      alt={m.name}
                      title={m.name}
                      className="h-6 w-6 rounded-full object-cover border-2 border-[#0F121C]"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 border-t border-[#272E3F] pt-3">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1.5">
                  {t.buildTogether.rolesNeeded}:
                </p>
                <div className="flex flex-wrap gap-1">
                  {(p.looking_for_roles || []).map((r) => (
                    <span
                      key={r}
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-500/10 border border-orange-500/25 text-orange-300"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-end gap-1 text-[11px] text-cyan-400 font-semibold">
                <span>{t.buildTogether.viewDetails}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
      </div>

      {/* Create Project Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent
          data-testid="create-project-dialog"
          className="max-w-2xl bg-[#0F121C] border-[#272E3F] text-white p-6 max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                Jarvint Team Formation
              </span>
            </div>
            <DialogTitle className="font-heading text-xl text-white">
              {t.buildTogether.modalTitle}
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              {t.buildTogether.modalSubtitle}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            <div>
              <label className="text-[11px] font-semibold text-gray-200 block mb-1">
                {t.buildTogether.projectTitle}
              </label>
              <Input
                data-testid="create-proj-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-200 block mb-1">
                {t.buildTogether.projectTagline}
              </label>
              <Input
                data-testid="create-proj-tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-200 block mb-1">
                {t.buildTogether.projectDesc}
              </label>
              <Textarea
                data-testid="create-proj-description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm resize-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-200 block mb-1">
                {t.buildTogether.rolesNeeded} (comma separated)
              </label>
              <Input
                data-testid="create-proj-roles"
                value={form.looking_for_roles}
                onChange={(e) => setForm({ ...form, looking_for_roles: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-200 block mb-1">
                {t.buildTogether.skillsNeeded} (comma separated)
              </label>
              <Input
                data-testid="create-proj-skills"
                value={form.skills_needed}
                onChange={(e) => setForm({ ...form, skills_needed: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>

            <div className="flex justify-end pt-3">
              <Button
                data-testid="submit-create-project"
                onClick={submitCreate}
                disabled={creating}
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 mr-2" />
                {creating
                  ? language === "id"
                    ? "Menerbitkan..."
                    : "Publishing..."
                  : t.buildTogether.createProjectBtn}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

