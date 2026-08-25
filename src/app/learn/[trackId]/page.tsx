"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Play,
  Zap,
  Trophy,
  Sparkles,
  Heart,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

export default function TrackDetailPage() {
  const { trackId } = useParams();
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [donateAmount, setDonateAmount] = useState(5);
  const [form, setForm] = useState({
    title: "",
    description: "",
    monetization: "free",
    price_usd: 9,
    duration_minutes: 60,
  });

  const load = async () => {
    if (!currentUser?.id || !trackId) return;
    try {
      setLoading(true);
      const res = await axios.get(
        `/api/learn/tracks/${trackId}?user_id=${currentUser.id}`
      );
      setTrack(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId, currentUser]);

  const openCourse = (c) => setSelectedCourse(c);

  const completeCourse = async () => {
    if (!selectedCourse) return;
    try {
      setProcessing(true);
      const res = await axios.post(
        `/api/learn/courses/${selectedCourse.id}/complete`,
        { user_id: currentUser.id }
      );
      if (res.data.already_completed) {
        toast.success(language === "id" ? "Sudah pernah diselesaikan." : "Already completed.");
      } else {
        toast.success(
          language === "id"
            ? `+${res.data.gained_xp} XP! Naik ke Level ${res.data.new_level}`
            : `+${res.data.gained_xp} XP! Reached Level ${res.data.new_level}`
        );
      }
      setSelectedCourse(null);
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to complete.");
    } finally {
      setProcessing(false);
    }
  };

  const purchaseCourse = async () => {
    if (!selectedCourse) return;
    try {
      setProcessing(true);
      const res = await axios.post(`/api/payments/unlock-course`, {
        course_id: selectedCourse.id,
        user_id: currentUser.id,
        origin_url: window.location.origin,
      });
      window.location.href = res.data.checkout_url;
    } catch (err) {
      toast.error("Failed to start checkout.");
      setProcessing(false);
    }
  };

  const submitDonation = async () => {
    if (!selectedCourse || donateAmount <= 0) return;
    try {
      setProcessing(true);
      const res = await axios.post(`/api/payments/donate-course`, {
        course_id: selectedCourse.id,
        user_id: currentUser.id,
        amount_usd: parseFloat(donateAmount),
        origin_url: window.location.origin,
      });
      window.location.href = res.data.checkout_url;
    } catch (err) {
      toast.error("Failed to donate.");
      setProcessing(false);
    }
  };

  const submitNewCourse = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error(language === "id" ? "Judul dan deskripsi wajib diisi." : "Title & description required.");
      return;
    }
    try {
      setProcessing(true);
      await axios.post(`/api/learn/courses`, {
        creator_id: currentUser.id,
        track_id: trackId,
        title: form.title,
        description: form.description,
        monetization: form.monetization,
        price_usd: form.price_usd,
        duration_minutes: form.duration_minutes,
      });
      toast.success(language === "id" ? "Course dipublikasikan!" : "Course published!");
      setShowCreate(false);
      setForm({ title: "", description: "", monetization: "free", price_usd: 9, duration_minutes: 60 });
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to publish.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-sm text-gray-400" data-testid="track-loading">
        {language === "id" ? "Memuat course..." : "Loading track..."}
      </div>
    );
  }
  if (!track) return null;

  const officialCourses = (track.courses || []).filter((c) => c.level <= 10);
  const communityCourses = (track.courses || []).filter((c) => c.level > 10);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="track-detail-page">
      <Link
        href="/learn"
        data-testid="track-back-link"
        className="inline-flex items-center gap-1.5 text-[11px] text-cyan-400 hover:text-cyan-300 font-mono uppercase tracking-wider"
      >
        <ArrowLeft className="h-3 w-3" /> {language === "id" ? "Semua Jalur" : "All Tracks"}
      </Link>

      {/* Header */}
      <div className={`jarvint-card overflow-hidden`}>
        <div className={`h-24 relative bg-gradient-to-br ${track.gradient}`}>
          <div className="absolute inset-0 bg-black/25" />
        </div>
        <div className="p-6 flex flex-col md:flex-row gap-4 items-start justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold text-white">{track.category}</h1>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-300 font-mono">
              <span className="flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-yellow-400" />
                {track.user_xp || 0} XP
              </span>
              <span>·</span>
              <span className="text-cyan-400 font-bold">Level {track.user_level || 1} / 10</span>
              <span>·</span>
              <span>{officialCourses.length} {language === "id" ? "level utama" : "core levels"}</span>
              {communityCourses.length > 0 && (
                <>
                  <span>·</span>
                  <span>{communityCourses.length} {language === "id" ? "community" : "community"}</span>
                </>
              )}
            </div>
            {/* Progress bar */}
            <div className="mt-3 max-w-md">
              <div className="h-2 rounded-full bg-[#272E3F] overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${track.gradient} transition-all`}
                  style={{ width: `${((track.user_level || 1) / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {track.can_create_course && (
            <Button
              data-testid="open-create-course"
              onClick={() => setShowCreate(true)}
              className="bg-gradient-to-r from-emerald-600 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20"
            >
              <Trophy className="h-3.5 w-3.5 mr-1.5" />
              {language === "id" ? "Buat Course Anda" : "Publish Your Course"}
            </Button>
          )}
        </div>
      </div>

      {/* Level ladder */}
      <div className="space-y-3">
        <h2 className="font-heading text-base font-bold text-white flex items-center gap-2">
          <Play className="h-4 w-4 text-cyan-400" />
          {language === "id" ? "Jalur Level (Berurutan)" : "Level Path (Sequential)"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {officialCourses.map((c) => {
            const locked = c.is_locked_by_progress;
            const paidLock = c.requires_purchase;
            return (
              <button
                key={c.id}
                data-testid={`course-${c.id}`}
                onClick={() => openCourse(c)}
                className={`text-left jarvint-card p-4 hover:border-blue-500/40 transition-all flex items-start gap-3 ${
                  locked ? "opacity-50" : ""
                }`}
                disabled={locked && !c.is_completed}
              >
                <div
                  className={`shrink-0 h-12 w-12 rounded-xl flex items-center justify-center font-heading font-black text-lg ${
                    c.is_completed
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : locked
                      ? "bg-[#0F121C] text-gray-500 border border-[#272E3F]"
                      : `bg-gradient-to-br ${track.gradient} text-white`
                  }`}
                >
                  {c.is_completed ? <CheckCircle2 className="h-5 w-5" /> : locked ? <Lock className="h-4 w-4" /> : c.level}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">
                      Level {c.level}
                    </span>
                    {c.is_free ? (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                        FREE
                      </span>
                    ) : (
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono font-bold border ${
                        c.is_unlocked_by_user
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}>
                        {c.is_unlocked_by_user ? "UNLOCKED" : `$${c.price_usd}`}
                      </span>
                    )}
                  </div>
                  <h4 className="font-heading text-sm font-bold text-white mt-1">
                    {(language === "id" && c.title_id) || c.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-snug">
                    {(language === "id" && c.description_id) || c.description}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-500 font-mono">
                    <span>+{c.xp_reward} XP</span>
                    <span>· {c.duration_minutes} min</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Community courses */}
      {communityCourses.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-heading text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            {language === "id" ? "Course Komunitas (Dari Builder Level 10)" : "Community Courses (from Level 10 Builders)"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {communityCourses.map((c) => (
              <button
                key={c.id}
                data-testid={`community-course-${c.id}`}
                onClick={() => openCourse(c)}
                className="text-left jarvint-card p-4 hover:border-emerald-500/40 transition-all"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.creator_avatar}
                    alt={c.creator_name}
                    className="h-6 w-6 rounded object-cover border border-[#272E3F]"
                  />
                  <span className="text-[11px] text-gray-300 font-mono">
                    {c.creator_name}
                  </span>
                  <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono font-bold border ${
                    c.monetization === "free"
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : c.monetization === "donation"
                      ? "bg-pink-500/15 text-pink-400 border-pink-500/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  }`}>
                    {c.monetization === "free" ? "FREE" : c.monetization === "donation" ? "DONATION" : `$${c.price_usd}`}
                  </span>
                </div>
                <h4 className="font-heading text-sm font-bold text-white mt-2">
                  {c.title}
                </h4>
                <p className="text-[11px] text-gray-400 mt-1 line-clamp-2">
                  {c.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Course Detail Dialog */}
      <Dialog open={!!selectedCourse} onOpenChange={(open) => !open && setSelectedCourse(null)}>
        <DialogContent
          data-testid="course-detail-dialog"
          className="max-w-lg bg-[#0F121C] border-[#272E3F] text-white p-6 max-h-[90vh] overflow-y-auto"
        >
          {selectedCourse && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                    Level {selectedCourse.level}
                  </span>
                  {selectedCourse.is_free ? (
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                      FREE
                    </span>
                  ) : (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-amber-300 border border-amber-500/30">
                      ${selectedCourse.price_usd}
                    </span>
                  )}
                </div>
                <DialogTitle className="text-xl text-white font-heading">
                  {(language === "id" && selectedCourse.title_id) || selectedCourse.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-300">
                  {(language === "id" && selectedCourse.description_id) || selectedCourse.description}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-mono font-semibold mb-1">
                    {language === "id" ? "Modul" : "Modules"}
                  </p>
                  <ul className="space-y-1">
                    {(selectedCourse.modules || []).map((m, idx) => (
                      <li
                        key={m.id}
                        className="text-xs text-gray-200 p-2 rounded bg-[#090A0F] border border-[#272E3F] flex items-center gap-2"
                      >
                        <span className="text-cyan-400 font-mono">{idx + 1}.</span>
                        <span>{m.title}</span>
                        <span className="ml-auto text-[10px] font-mono text-gray-500">
                          {m.duration}m · {m.type}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-300 font-mono">
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Zap className="h-3 w-3" />
                    +{selectedCourse.xp_reward} XP
                  </span>
                  <span>· {selectedCourse.duration_minutes} min</span>
                </div>

                {/* Actions */}
                {selectedCourse.requires_purchase ? (
                  <Button
                    data-testid="unlock-course-btn"
                    onClick={purchaseCourse}
                    disabled={processing}
                    className="w-full bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white text-xs font-semibold"
                  >
                    <Lock className="h-3.5 w-3.5 mr-1.5" />
                    {language === "id"
                      ? `Buka Course Ini — $${selectedCourse.price_usd}`
                      : `Unlock This Course — $${selectedCourse.price_usd}`}
                  </Button>
                ) : (
                  <Button
                    data-testid="complete-course-btn"
                    onClick={completeCourse}
                    disabled={processing || selectedCourse.is_completed}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold"
                  >
                    {selectedCourse.is_completed ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                        {language === "id" ? "Sudah Selesai" : "Completed"}
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 mr-1.5" />
                        {language === "id" ? "Mulai & Selesaikan Level" : "Start & Complete Level"}
                      </>
                    )}
                  </Button>
                )}

                {selectedCourse.donation_enabled && (
                  <Button
                    data-testid="donate-course-btn"
                    onClick={() => setDonateOpen(true)}
                    variant="outline"
                    className="w-full border-pink-500/40 bg-pink-500/10 hover:bg-pink-500/15 text-pink-300 text-xs"
                  >
                    <Heart className="h-3.5 w-3.5 mr-1.5" />
                    {language === "id" ? "Donasi ke Creator" : "Support Creator"}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Donation Modal */}
      <Dialog open={donateOpen} onOpenChange={setDonateOpen}>
        <DialogContent
          data-testid="donation-dialog"
          className="max-w-md bg-[#0F121C] border-[#272E3F] text-white p-6"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-white">
              {language === "id" ? "Dukung Creator" : "Support the Creator"}
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              {language === "id"
                ? "100% donasi disalurkan ke creator course. Powered by Stripe."
                : "100% goes to the course creator. Powered by Stripe."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 space-y-3">
            <div className="flex gap-2">
              {[3, 5, 10, 20].map((amt) => (
                <button
                  key={amt}
                  data-testid={`donate-preset-${amt}`}
                  onClick={() => setDonateAmount(amt)}
                  className={`flex-1 text-xs py-2 rounded-lg border transition-colors ${
                    donateAmount === amt
                      ? "border-pink-500/50 bg-pink-500/15 text-pink-300"
                      : "border-[#272E3F] bg-[#090A0F] text-gray-300 hover:bg-[#1A1E2E]"
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
            <div>
              <label className="text-[11px] text-gray-300 mb-1 block">
                {language === "id" ? "Atau jumlah custom (USD)" : "Or custom amount (USD)"}
              </label>
              <Input
                data-testid="donation-amount-input"
                type="number"
                min="1"
                value={donateAmount}
                onChange={(e) => setDonateAmount(e.target.value)}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>
            <Button
              data-testid="submit-donation"
              onClick={submitDonation}
              disabled={processing}
              className="w-full bg-gradient-to-r from-pink-600 to-fuchsia-500 hover:from-pink-500 hover:to-fuchsia-400 text-white text-xs"
            >
              <DollarSign className="h-3.5 w-3.5 mr-1" />
              {language === "id" ? `Donasi $${donateAmount}` : `Donate $${donateAmount}`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Course Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent
          data-testid="create-course-dialog"
          className="max-w-lg bg-[#0F121C] border-[#272E3F] text-white p-6 max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="h-4 w-4 text-emerald-400" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                Level 10 Unlocked
              </span>
            </div>
            <DialogTitle className="text-white font-heading">
              {language === "id" ? "Publikasikan Course Anda" : "Publish Your Course"}
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              {language === "id"
                ? `Anda mencapai Level 10 di ${track.category}. Bagikan keahlian Anda dengan komunitas.`
                : `You reached Level 10 in ${track.category}. Share your expertise with the community.`}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3 space-y-3">
            <div>
              <label className="text-[11px] text-gray-300 mb-1 block">
                {language === "id" ? "Judul Course" : "Course Title"}
              </label>
              <Input
                data-testid="create-course-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-300 mb-1 block">
                {language === "id" ? "Deskripsi" : "Description"}
              </label>
              <Textarea
                data-testid="create-course-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="bg-[#090A0F] border-[#272E3F] text-white text-sm resize-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-300 mb-1 block">
                {language === "id" ? "Model Monetisasi" : "Monetization Model"}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { v: "free", labelId: "Gratis", labelEn: "Free" },
                  { v: "paid", labelId: "Berbayar", labelEn: "Paid" },
                  { v: "donation", labelId: "Gratis + Donasi", labelEn: "Free + Donate" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    data-testid={`monetization-${opt.v}`}
                    type="button"
                    onClick={() => setForm({ ...form, monetization: opt.v })}
                    className={`text-xs py-2 rounded-lg border transition-colors ${
                      form.monetization === opt.v
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                        : "border-[#272E3F] bg-[#090A0F] text-gray-300 hover:bg-[#1A1E2E]"
                    }`}
                  >
                    {language === "id" ? opt.labelId : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>
            {form.monetization === "paid" && (
              <div>
                <label className="text-[11px] text-gray-300 mb-1 block">
                  {language === "id" ? "Harga (USD)" : "Price (USD)"}
                </label>
                <Input
                  data-testid="create-course-price"
                  type="number"
                  min="1"
                  value={form.price_usd}
                  onChange={(e) => setForm({ ...form, price_usd: parseFloat(e.target.value) })}
                  className="bg-[#090A0F] border-[#272E3F] text-white text-sm"
                />
              </div>
            )}
            <Button
              data-testid="submit-create-course"
              onClick={submitNewCourse}
              disabled={processing}
              className="w-full bg-gradient-to-r from-emerald-600 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 text-white text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {processing ? "..." : language === "id" ? "Terbitkan Course" : "Publish Course"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
