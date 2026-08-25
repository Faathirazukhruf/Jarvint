"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Textarea } from "@/legacy/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/legacy/components/ui/dialog";
import {
  Users2,
  Sparkles,
  ArrowLeft,
  Github,
  ExternalLink,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joinOpen, setJoinOpen] = useState(false);
  const [pitch, setPitch] = useState(
    "I can bring hands-on expertise in AI security agents and would love to co-architect the autonomous scanning pipeline."
  );

  const load = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await axios.get(`/api/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const submitJoinRequest = async () => {
    try {
      await axios.post(`/api/projects/${project.id}/join-request`, {
        user_id: currentUser?.id || "user-faathir",
        pitch_message: pitch,
      });
      toast.success(
        language === "id" ? "Permintaan bergabung terkirim!" : "Join request submitted!"
      );
      setJoinOpen(false);
      await load();
    } catch (err) {
      toast.error("Failed to send request.");
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      await axios.post(
        `/api/projects/${project.id}/join-request/${requestId}/action`,
        { action }
      );
      toast.success(action === "accept" ? "Accepted!" : "Rejected");
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-sm text-gray-400" data-testid="project-loading">
        {language === "id" ? "Memuat proyek..." : "Loading project..."}
      </div>
    );
  }
  if (!project) return null;

  const isCreator = project.creator_id === currentUser?.id;
  const isMember = (project.members || []).some((m) => m.user_id === currentUser?.id);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="project-detail-page">
      <Link
        href="/build-together"
        data-testid="project-back-link"
        className="inline-flex items-center gap-1.5 text-[11px] text-cyan-400 hover:text-cyan-300 font-mono uppercase tracking-wider"
      >
        <ArrowLeft className="h-3 w-3" /> Build Together
      </Link>

      {/* Header */}
      <div className="jarvint-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-300 border border-blue-500/30 uppercase tracking-widest">
                {project.category}
              </span>
              <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-500/30">
                {project.status}
              </span>
            </div>
            <h1 className="font-heading text-3xl font-bold text-white">{project.title}</h1>
            <p className="text-sm text-cyan-400 font-medium mt-1">{project.tagline}</p>
            <p className="text-sm text-gray-300 mt-3 leading-relaxed">
              {(language === "id" && project.description_id) || project.description}
            </p>
            <div className="flex items-center gap-3 mt-4 flex-wrap">
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="project-repo-link"
                  className="flex items-center gap-1.5 text-[11px] text-gray-300 hover:text-cyan-400 font-mono"
                >
                  <Github className="h-3.5 w-3.5" /> Repository
                </a>
              )}
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] text-gray-300 hover:text-cyan-400 font-mono"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                </a>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col gap-2 min-w-[180px]">
            <div className="p-3 rounded-xl bg-[#0F121C] border border-[#272E3F]">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold">
                {t.buildTogether.teamStatus}
              </p>
              <div className="text-2xl font-mono font-bold text-cyan-300 mt-0.5">
                {project.team_current}/{project.team_max}
              </div>
            </div>
            {!isMember && !isCreator && (
              <Button
                data-testid="join-project-btn"
                onClick={() => setJoinOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs"
              >
                <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                {t.buildTogether.joinBtn}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Roles + Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="jarvint-card p-5">
          <h3 className="font-heading text-base font-bold text-white mb-3">
            {t.buildTogether.rolesNeeded}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(project.looking_for_roles || []).map((r) => (
              <span
                key={r}
                className="text-[11px] font-mono px-2 py-1 rounded bg-orange-500/10 border border-orange-500/25 text-orange-300"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
        <div className="jarvint-card p-5">
          <h3 className="font-heading text-base font-bold text-white mb-3">
            {t.buildTogether.skillsNeeded}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(project.skills_needed || []).map((s) => (
              <span
                key={s}
                className="text-[11px] font-mono px-2 py-1 rounded bg-blue-500/10 border border-blue-500/25 text-blue-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Team */}
      <div className="jarvint-card p-5">
        <h3 className="font-heading text-base font-bold text-white mb-3 flex items-center gap-2">
          <Users2 className="h-4 w-4 text-blue-400" />
          {t.buildTogether.members}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(project.members || []).map((m) => (
            <div
              key={m.user_id}
              data-testid={`project-member-${m.user_id}`}
              className="flex items-center gap-3 p-2.5 rounded-lg border border-[#272E3F] bg-[#0F121C]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.avatar}
                alt={m.name}
                className="h-10 w-10 rounded-lg object-cover border border-[#272E3F]"
              />
              <div>
                <div className="text-sm font-semibold text-white">{m.name}</div>
                <div className="text-[11px] text-gray-400">{m.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Builders (AI Project Match) */}
      <div className="jarvint-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h3 className="font-heading text-base font-bold text-white">
            {t.buildTogether.recommendedBuildersTitle}
          </h3>
          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 border border-cyan-500/30">
            AI
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(project.recommended_builders || []).map((u) => (
            <div
              key={u.id}
              data-testid={`recommended-builder-${u.id}`}
              className="p-3 rounded-lg border border-[#272E3F] bg-[#0F121C] flex items-start gap-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={u.avatar}
                alt={u.name}
                className="h-11 w-11 rounded-lg object-cover border border-[#272E3F]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-white truncate">{u.name}</h4>
                  <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                    {u.match_score}%
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 truncate">{u.headline}</p>
                <p className="text-[11px] text-gray-300 mt-1 leading-snug">
                  {u.match_reason}
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {(u.matched_skills || []).slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="text-[9px] font-mono px-1 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <Button
                  data-testid={`invite-to-project-${u.id}`}
                  size="sm"
                  onClick={() =>
                    toast.success(
                      language === "id"
                        ? `Undangan terkirim ke ${u.name}`
                        : `Invite sent to ${u.name}`
                    )
                  }
                  className="mt-2 h-7 bg-blue-600 hover:bg-blue-500 text-white text-[10px]"
                >
                  <UserPlus className="h-3 w-3 mr-1" />
                  {t.buildTogether.inviteBtn}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Join Requests (for creator) */}
      {isCreator && (project.join_requests || []).length > 0 && (
        <div className="jarvint-card p-5">
          <h3 className="font-heading text-base font-bold text-white mb-3">
            {t.buildTogether.joinRequests}
          </h3>
          <div className="space-y-2">
            {project.join_requests.map((r) => (
              <div
                key={r.id}
                className="flex items-start gap-3 p-3 rounded-lg border border-[#272E3F] bg-[#0F121C]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.avatar}
                  alt={r.name}
                  className="h-9 w-9 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-white">{r.name}</div>
                  <div className="text-[11px] text-gray-400">{r.role}</div>
                  <p className="text-xs text-gray-300 mt-1">"{r.pitch_message}"</p>
                </div>
                {r.status === "pending" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleRequestAction(r.id, "accept")}
                      className="h-7 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px]"
                    >
                      {t.buildTogether.accept}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRequestAction(r.id, "reject")}
                      className="h-7 border-[#272E3F] text-gray-300 text-[10px]"
                    >
                      {t.buildTogether.reject}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Join Modal */}
      <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
        <DialogContent className="bg-[#0F121C] border-[#272E3F] text-white max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-white font-heading">
              {t.buildTogether.joinBtn}
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              {t.buildTogether.pitchPlaceholder}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            data-testid="join-pitch-input"
            rows={4}
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            className="bg-[#090A0F] border-[#272E3F] text-white text-sm resize-none mt-2"
          />
          <Button
            data-testid="submit-join-request"
            onClick={submitJoinRequest}
            className="mt-3 bg-blue-600 hover:bg-blue-500 text-white text-xs"
          >
            Send Request
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
