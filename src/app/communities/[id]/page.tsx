"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/legacy/context/AuthContext";
import { useLanguage } from "@/legacy/context/LanguageContext";
import { Button } from "@/legacy/components/ui/button";
import { Input } from "@/legacy/components/ui/input";
import { Textarea } from "@/legacy/components/ui/textarea";
import { Users2, ChevronUp, MessageSquare, Sparkles, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

export default function CommunityDetailPage() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  const load = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/communities/${id}`);
      setCommunity(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleJoin = async () => {
    if (!community) return;
    try {
      const res = await axios.post(`/api/communities/${community.id}/join`, {
        user_id: currentUser?.id || "user-faathir",
      });
      setCommunity({ ...community, ...res.data.community });
      toast.success(
        res.data.joined
          ? language === "id"
            ? "Berhasil bergabung dengan komunitas!"
            : "You joined the community!"
          : language === "id"
          ? "Anda meninggalkan komunitas."
          : "You left the community."
      );
    } catch (err) {
      toast.error("Failed to update membership.");
    }
  };

  const createDiscussion = async () => {
    if (!newTitle.trim()) return;
    try {
      setPosting(true);
      const res = await axios.post(
        `/api/communities/${community.id}/discussions`,
        {
          author_id: currentUser?.id || "user-faathir",
          title: newTitle,
          content: newContent,
          language,
          trigger_ai: true,
        }
      );
      setCommunity({
        ...community,
        discussions: [res.data, ...(community.discussions || [])],
      });
      setNewTitle("");
      setNewContent("");
      setExpandedId(res.data.id);
      toast.success(
        language === "id"
          ? "Diskusi dipublikasi. Jarvint Community Intelligence sedang membantu menjawab..."
          : "Discussion posted. Jarvint Community Intelligence is preparing the answer..."
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to post discussion.");
    } finally {
      setPosting(false);
    }
  };

  const upvote = async (discussionId) => {
    try {
      const res = await axios.post(`/api/communities/discussions/${discussionId}/upvote`, {
        user_id: currentUser?.id || "user-faathir",
      });
      setCommunity({
        ...community,
        discussions: (community.discussions || []).map((d) =>
          d.id === discussionId ? res.data : d
        ),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const submitComment = async (discussionId) => {
    const content = commentInputs[discussionId];
    if (!content?.trim()) return;
    try {
      const res = await axios.post(
        `/api/communities/discussions/${discussionId}/comment`,
        {
          author_id: currentUser?.id || "user-faathir",
          content,
        }
      );
      setCommunity({
        ...community,
        discussions: (community.discussions || []).map((d) =>
          d.id === discussionId ? res.data : d
        ),
      });
      setCommentInputs({ ...commentInputs, [discussionId]: "" });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-sm text-gray-400" data-testid="community-detail-loading">
        {language === "id" ? "Memuat komunitas..." : "Loading community..."}
      </div>
    );
  }
  if (!community) return null;

  const isMember = (community.members || []).includes(currentUser?.id);
  const desc = language === "id" ? community.description_id || community.description : community.description;
  const tagline = language === "id" ? community.tagline_id || community.tagline : community.tagline;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="community-detail-page">
      <Link
        href="/communities"
        data-testid="community-back-link"
        className="inline-flex items-center gap-1.5 text-[11px] text-cyan-400 hover:text-cyan-300 font-mono uppercase tracking-wider"
      >
        <ArrowLeft className="h-3 w-3" /> {language === "id" ? "Semua Komunitas" : "All Communities"}
      </Link>

      {/* Header banner */}
      <div className="jarvint-card overflow-hidden">
        <div className={`h-32 relative bg-gradient-to-br ${community.banner_gradient}`}>
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="p-6 -mt-8 relative flex flex-col sm:flex-row gap-4 items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={community.avatar}
            alt={community.name}
            className="h-20 w-20 rounded-2xl object-cover border-4 border-[#0F121C] shadow-lg"
          />
          <div className="flex-1">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              {community.name}
            </h1>
            <p className="text-sm text-cyan-400 font-medium mt-1">{tagline}</p>
            <p className="text-xs text-gray-300 mt-2 max-w-2xl leading-relaxed">{desc}</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-300">
                <Users2 className="h-3.5 w-3.5 text-blue-400" />
                <span className="font-mono font-semibold">
                  {community.member_count.toLocaleString()}
                </span>
                <span className="text-gray-500">{t.communities.membersCount}</span>
              </div>
            </div>
          </div>
          <Button
            data-testid="community-join-btn"
            onClick={toggleJoin}
            size="sm"
            className={
              isMember
                ? "bg-emerald-600/25 text-emerald-300 border border-emerald-500/50 text-xs"
                : "bg-blue-600 hover:bg-blue-500 text-white text-xs"
            }
          >
            {isMember ? t.communities.joined : t.communities.joinCommunity}
          </Button>
        </div>
      </div>

      {/* New Discussion */}
      <div className="jarvint-card p-5">
        <h2 className="font-heading text-base font-bold text-white mb-3 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-cyan-400" />
          {t.communities.newDiscussionBtn}
        </h2>
        <div className="space-y-2">
          <Input
            data-testid="community-new-title-input"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={
              language === "id"
                ? "Judul pertanyaan atau diskusi teknis..."
                : "Technical question or discussion title..."
            }
            className="bg-[#0F121C] border-[#272E3F] text-white text-sm"
          />
          <Textarea
            data-testid="community-new-content-input"
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={
              language === "id"
                ? "Deskripsi detail arsitektur atau pertanyaan Anda..."
                : "Detailed architectural context or question..."
            }
            className="bg-[#0F121C] border-[#272E3F] text-white text-sm resize-none"
          />
          <Button
            data-testid="community-post-discussion-btn"
            onClick={createDiscussion}
            disabled={posting || !newTitle.trim()}
            size="sm"
            className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-cyan-200" />
            {posting
              ? language === "id"
                ? "Mempublikasikan..."
                : "Publishing..."
              : t.communities.newDiscussionBtn}
          </Button>
        </div>
      </div>

      {/* Discussions */}
      <div className="space-y-4">
        <h2 className="font-heading text-base font-bold text-white">
          {t.communities.discussions}
        </h2>
        {(community.discussions || []).length === 0 && (
          <div className="text-xs text-gray-400 text-center py-8 jarvint-card">
            {language === "id"
              ? "Belum ada diskusi. Jadilah yang pertama memulai!"
              : "No discussions yet. Be the first to start one!"}
          </div>
        )}
        {(community.discussions || []).map((d) => (
          <div
            key={d.id}
            data-testid={`discussion-card-${d.id}`}
            className="jarvint-card p-5"
          >
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={d.author_avatar}
                alt={d.author_name}
                className="h-10 w-10 rounded-lg object-cover border border-[#272E3F]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-base font-bold text-white">
                    {d.title}
                  </h3>
                  {d.is_ai_answered && (
                    <span
                      data-testid="ai-answered-badge"
                      className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 border border-cyan-500/30"
                    >
                      AI ANSWER
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                  {d.author_name} · {d.author_role}
                </p>
                <p className="text-xs text-gray-300 mt-2 leading-relaxed">{d.content}</p>
                <div className="flex flex-wrap gap-1 mt-3">
                  {(d.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* AI Answer */}
                {d.ai_answer && (
                  <div
                    data-testid={`ai-answer-${d.id}`}
                    className="mt-4 p-4 rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/5 to-blue-500/5"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-cyan-400" />
                      <h4 className="font-heading text-sm font-bold text-white">
                        {t.communities.aiAnswerTitle}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed mb-3">
                      {(language === "id" && d.ai_answer.summary_id) || d.ai_answer.summary}
                    </p>
                    {(d.ai_answer.architectural_pillars || []).length > 0 && (
                      <div className="mb-3">
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1.5">
                          {t.communities.architecturalPillars}
                        </p>
                        <ul className="space-y-1">
                          {d.ai_answer.architectural_pillars.map((p, idx) => (
                            <li
                              key={idx}
                              className="text-[11px] text-gray-200 leading-relaxed"
                            >
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {(d.ai_answer.suggested_experts || []).length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1.5">
                          {t.communities.suggestedExperts}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {d.ai_answer.suggested_experts.map((ex) => (
                            <div
                              key={ex.user_id}
                              className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#0F121C] border border-[#272E3F]"
                            >
                              {ex.avatar ? (
                                <img
                                  src={ex.avatar}
                                  alt={ex.name}
                                  className="h-5 w-5 rounded object-cover"
                                />
                              ) : null}
                              <div>
                                <div className="text-[11px] text-white font-semibold leading-none">
                                  {ex.name}
                                </div>
                                <div className="text-[9px] text-gray-400 mt-0.5">{ex.role}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3 mt-3">
                  <button
                    data-testid={`upvote-btn-${d.id}`}
                    onClick={() => upvote(d.id)}
                    className="flex items-center gap-1 text-[11px] text-gray-300 hover:text-cyan-400"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                    {d.upvotes} {t.communities.upvote}
                  </button>
                  <button
                    data-testid={`toggle-comments-${d.id}`}
                    onClick={() => setExpandedId(expandedId === d.id ? null : d.id)}
                    className="flex items-center gap-1 text-[11px] text-gray-300 hover:text-cyan-400"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {d.comments_count || 0} {t.communities.comments}
                  </button>
                </div>

                {/* Comments */}
                {expandedId === d.id && (
                  <div className="mt-3 space-y-2">
                    {(d.comments || []).map((c) => (
                      <div
                        key={c.id}
                        className="p-2.5 rounded-lg bg-[#0F121C] border border-[#272E3F] flex gap-2"
                      >
                        {c.author_avatar && (
                          <img src={c.author_avatar} alt={c.author_name} className="h-6 w-6 rounded object-cover" />
                        )}
                        <div className="flex-1">
                          <div className="text-[11px] text-white font-semibold">
                            {c.author_name}{" "}
                            <span className="text-gray-500 font-normal">· {c.author_role}</span>
                          </div>
                          <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                            {c.content}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Input
                        data-testid={`comment-input-${d.id}`}
                        value={commentInputs[d.id] || ""}
                        onChange={(e) =>
                          setCommentInputs({ ...commentInputs, [d.id]: e.target.value })
                        }
                        placeholder={t.communities.writeCommentPlaceholder}
                        className="bg-[#0F121C] border-[#272E3F] text-white text-xs h-8"
                      />
                      <Button
                        data-testid={`submit-comment-${d.id}`}
                        size="sm"
                        onClick={() => submitComment(d.id)}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 h-8"
                      >
                        Send
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
