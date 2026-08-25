/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Input } from "@/legacy/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/legacy/components/ui/dialog";
import { Sparkles, MapPin, Search, Copy, Building2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

const WORKPLACES = ["All", "Remote", "Hybrid", "Onsite"];
const LEVELS = ["All", "Mid", "Senior", "Lead"];

export default function OpportunitiesPage() {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [workplace, setWorkplace] = useState("All");
  const [level, setLevel] = useState("All");
  const [selectedJob, setSelectedJob] = useState(null);
  const [tailored, setTailored] = useState(null);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        user_id: currentUser?.id || "user-faathir",
        language,
      });
      if (search) params.append("search", search);
      if (workplace !== "All") params.append("workplace", workplace);
      if (level !== "All") params.append("experience", level);
      const res = await axios.get(`/api/opportunities?${params}`);
      setJobs(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, workplace, level, language]);

  const openJob = (job) => {
    setSelectedJob(job);
    setTailored(null);
  };

  const generateApplication = async () => {
    if (!selectedJob) return;
    try {
      setGenerating(true);
      const res = await axios.post(`/api/opportunities/generate-tailored-application`, {
        job_id: selectedJob.id,
        user_id: currentUser?.id || "user-faathir",
        language,
      });
      setTailored(res.data);
      toast.success(
        language === "id" ? "Paket lamaran presisi berhasil dihasilkan!" : "Tailored application ready!"
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate application.");
    } finally {
      setGenerating(false);
    }
  };

  const copyAll = () => {
    if (!tailored?.application) return;
    const text = `CV Summary:\n${tailored.application.cv_summary}\n\nKey Skills:\n${(tailored.application.key_skill_emphasis || []).map((k) => "• " + k).join("\n")}\n\nCover Letter:\n${tailored.application.cover_letter}\n\nInterview Talking Points:\n${(tailored.application.interview_talking_points || []).map((k) => "• " + k).join("\n")}`;
    navigator.clipboard.writeText(text);
    toast.success(t.opportunities.copied);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="opportunities-page">
      <div>
        <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
          Jarvint Career Intelligence
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
          {t.opportunities.title}
        </h1>
        <p className="text-sm text-gray-400 mt-1 max-w-2xl">{t.opportunities.subtitle}</p>
        <div className="mt-2 text-[10px] font-mono uppercase tracking-widest text-orange-400">
          {language === "id"
            ? "★ Data peluang bersifat demo fiktif untuk keperluan showcase"
            : "★ Opportunity data is fictional demo content for showcase purposes"}
        </div>
      </div>

      {/* Filters */}
      <div className="jarvint-card p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              data-testid="opportunities-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.opportunities.searchPlaceholder}
              className="pl-9 bg-[#0F121C] border-[#272E3F] text-white text-sm h-10"
            />
          </div>
          <Button
            data-testid="opportunities-search-btn"
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs h-10 px-4"
          >
            Search
          </Button>
        </form>
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mr-1">
              Type:
            </span>
            {WORKPLACES.map((w) => (
              <button
                key={w}
                data-testid={`workplace-filter-${w}`}
                onClick={() => setWorkplace(w)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                  workplace === w
                    ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                    : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200"
                }`}
              >
                {w === "All" ? t.opportunities.allWorkplaces : w}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mr-1">
              Level:
            </span>
            {LEVELS.map((l) => (
              <button
                key={l}
                data-testid={`level-filter-${l}`}
                onClick={() => setLevel(l)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                  level === l
                    ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                    : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200"
                }`}
              >
                {l === "All" ? t.opportunities.allLevels : l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Jobs list */}
      <div className="space-y-3">
        {loading && (
          <div className="text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Mencocokkan peluang..." : "Matching opportunities..."}
          </div>
        )}
        {!loading && jobs.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Tidak ada peluang yang cocok." : "No matching opportunities."}
          </div>
        )}
        {!loading &&
          jobs.map((job) => (
            <div
              key={job.id}
              data-testid={`job-card-${job.id}`}
              className="jarvint-card p-5 hover:border-blue-500/40 transition-all cursor-pointer"
              onClick={() => openJob(job)}
            >
              <div className="flex items-start gap-4">
                {job.company_logo ? (
<img
                    src={job.company_logo}
                    alt={job.company}
                    className="h-12 w-12 rounded-lg object-cover border border-[#272E3F]"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-blue-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-base font-bold text-white">
                        {job.title}
                      </h3>
                      <p className="text-xs text-gray-300 font-medium">
                        {job.company}{" "}
                        <span className="text-gray-500 font-mono ml-1">
                          · {job.company_type}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono font-semibold">
                        {t.dashboard.matchScore}
                      </div>
                      <div className="text-2xl font-mono font-bold text-cyan-300">
                        {job.match_score}%
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 items-center text-[11px] text-gray-400 mt-2 font-mono">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job.location}
                    </div>
                    <span>· {job.workplace_type}</span>
                    <span>· {job.experience_level}</span>
                    <span>· {job.salary_range}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {(job.skills_required || []).slice(0, 6).map((s) => (
                      <span
                        key={s}
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                          (job.matched_skills || []).includes(s)
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                            : "bg-[#0F121C] border-[#272E3F] text-gray-400"
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 border-t border-[#272E3F] pt-3">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1">
                      {t.opportunities.whyMatches}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {(job.match_reasons || []).slice(0, 4).map((r, idx) => (
                        <li key={idx} className="text-[11px] text-gray-300">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Job Detail Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent
          data-testid="job-detail-dialog"
          className="max-w-2xl bg-[#0F121C] border-[#272E3F] text-white p-0 max-h-[90vh] overflow-y-auto"
        >
          {selectedJob && (
            <div className="p-6">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-400 border border-cyan-500/30 uppercase tracking-widest">
                    {selectedJob.match_score}% Match
                  </span>
                  <span className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                    Demo Data
                  </span>
                </div>
                <DialogTitle className="font-heading text-2xl text-white">
                  {selectedJob.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-300">
                  {selectedJob.company} · {selectedJob.workplace_type} · {selectedJob.salary_range}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1">
                    {language === "id" ? "Deskripsi Peran" : "Role Description"}
                  </p>
                  <p className="text-xs text-gray-200 leading-relaxed">
                    {(language === "id" && selectedJob.description_id) || selectedJob.description}
                  </p>
                </div>
                {(selectedJob.responsibilities || []).length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1">
                      {language === "id" ? "Tanggung Jawab" : "Responsibilities"}
                    </p>
                    <ul className="space-y-1">
                      {selectedJob.responsibilities.map((r, idx) => (
                        <li key={idx} className="text-xs text-gray-200 leading-relaxed">
                          • {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(selectedJob.requirements || []).length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1">
                      {language === "id" ? "Persyaratan" : "Requirements"}
                    </p>
                    <ul className="space-y-1">
                      {selectedJob.requirements.map((r, idx) => (
                        <li key={idx} className="text-xs text-gray-200 leading-relaxed">
                          • {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Button
                  data-testid="generate-application-btn"
                  onClick={generateApplication}
                  disabled={generating}
                  className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold py-2.5"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-2 text-cyan-200" />
                  {generating ? t.opportunities.generating : t.opportunities.generateApplicationBtn}
                </Button>

                {/* Tailored Application */}
                {tailored?.application && (
                  <div
                    data-testid="tailored-application-result"
                    className="mt-4 p-4 rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                        {t.opportunities.modalTitle}
                      </h3>
                      <Button
                        data-testid="copy-application-btn"
                        onClick={copyAll}
                        size="sm"
                        variant="outline"
                        className="border-[#272E3F] bg-[#0F121C] text-gray-200 text-[10px] hover:bg-[#1A1E2E] h-7"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        {t.opportunities.copyAll}
                      </Button>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1">
                        {t.opportunities.cvSummary}
                      </p>
                      <p className="text-xs text-gray-200 leading-relaxed">
                        {tailored.application.cv_summary}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1">
                        {t.opportunities.skillEmphasis}
                      </p>
                      <ul className="space-y-1">
                        {(tailored.application.key_skill_emphasis || []).map((k, idx) => (
                          <li key={idx} className="text-xs text-gray-200 leading-snug">
                            • {k}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1">
                        {t.opportunities.coverLetter}
                      </p>
                      <div className="text-xs text-gray-200 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto p-2 bg-[#0F121C] border border-[#272E3F] rounded">
                        {tailored.application.cover_letter}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1">
                        {t.opportunities.interviewPoints}
                      </p>
                      <ul className="space-y-1">
                        {(tailored.application.interview_talking_points || []).map((k, idx) => (
                          <li key={idx} className="text-xs text-gray-200 leading-snug">
                            • {k}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

