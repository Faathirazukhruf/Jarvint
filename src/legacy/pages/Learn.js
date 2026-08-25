import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/button";
import { Sparkles, Zap, Trophy, ArrowRight, Star, Lock } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const TRACK_ICONS = {
  "ai-engineering": "🧠",
  cybersecurity: "🛡️",
  web3: "⛓️",
  fullstack: "⚡",
  "data-science": "📊",
  design: "🎨",
};

export default function Learn() {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const [tracks, setTracks] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!currentUser?.id) return;
      try {
        setLoading(true);
        const [t, lb] = await Promise.all([
          axios.get(`${BACKEND_URL}/api/learn/tracks?user_id=${currentUser.id}`),
          axios.get(`${BACKEND_URL}/api/learn/leaderboard`),
        ]);
        setTracks(t.data || []);
        setLeaderboard(lb.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser]);

  const topRec = tracks.find((t) => t.is_top_recommendation);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="learn-page">
      <div>
        <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
          Jarvint Academy · Gamified Learning
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
          {language === "id" ? "Belajar & Naik Level" : "Learn & Level Up"}
        </h1>
        <p className="text-sm text-gray-400 mt-1 max-w-2xl">
          {language === "id"
            ? "Selesaikan course berjenjang seperti bermain game. Naik ke Level 10 di suatu bidang untuk membuka hak membuat course sendiri."
            : "Complete tiered courses like leveling up in a game. Reach Level 10 in any track to unlock your right to publish your own course."}
        </p>
      </div>

      {/* AI Recommendation Banner */}
      {topRec && (
        <div
          data-testid="learn-ai-recommendation"
          className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/60 via-blue-950/40 to-indigo-950/40 p-5"
        >
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="relative flex items-center gap-4 flex-wrap">
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shrink-0">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-[250px]">
              <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-semibold">
                {language === "id" ? "Rekomendasi AI berdasarkan Profil Anda" : "AI Recommended for Your Profile"}
              </p>
              <h3 className="font-heading text-xl font-bold text-white mt-1">
                {TRACK_ICONS[topRec.track_id] || "🎯"} {topRec.category}
              </h3>
              <p className="text-xs text-gray-300 mt-1">
                {language === "id"
                  ? `Skill dan minat riset Anda paling selaras dengan jalur ini (kecocokan ${topRec.recommendation_score}%).`
                  : `Your skills and research interests best match this track (${topRec.recommendation_score}% fit).`}
              </p>
            </div>
            <Link
              to={`/learn/${topRec.track_id}`}
              data-testid="learn-start-recommendation"
              className="shrink-0"
            >
              <Button className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold px-5">
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                {language === "id" ? "Mulai Jalur" : "Start Track"}
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Tracks Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {loading && (
            <div className="col-span-full text-center text-sm text-gray-400 py-10">
              {language === "id" ? "Memuat kurikulum..." : "Loading tracks..."}
            </div>
          )}
          {!loading &&
            tracks.map((tr) => {
              const progress = (tr.user_level / 10) * 100;
              return (
                <Link
                  key={tr.track_id}
                  to={`/learn/${tr.track_id}`}
                  data-testid={`track-card-${tr.track_id}`}
                  className="jarvint-card overflow-hidden hover:border-blue-500/40 transition-all group flex flex-col"
                >
                  <div className={`h-16 relative bg-gradient-to-br ${tr.gradient}`}>
                    <div className="absolute inset-0 bg-black/25" />
                    <div className="absolute top-2 left-3 text-2xl">
                      {TRACK_ICONS[tr.track_id] || "🎯"}
                    </div>
                    <div className="absolute top-2 right-2">
                      {tr.is_top_recommendation && (
                        <span className="rounded bg-cyan-500/30 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-100 border border-cyan-400/50 backdrop-blur">
                          {tr.recommendation_score}% AI FIT
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-heading text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {tr.category}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#272E3F] overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${tr.gradient}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-white">
                        Lv{tr.user_level}/10
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-gray-400">
                      <span>
                        <Zap className="inline h-3 w-3 text-yellow-400 mr-1" />
                        {tr.user_xp} XP
                      </span>
                      <span>{tr.total_levels} {language === "id" ? "level" : "levels"}</span>
                    </div>
                    {tr.can_create_course && (
                      <div className="mt-2 flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-semibold">
                        <Trophy className="h-3 w-3" />
                        {language === "id" ? "Bisa Buat Course!" : "Can Create Course!"}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
        </div>

        {/* Leaderboard */}
        <div className="jarvint-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="h-4 w-4 text-yellow-400" />
            <h3 className="font-heading text-base font-bold text-white">
              {language === "id" ? "Leaderboard Builder" : "Builder Leaderboard"}
            </h3>
          </div>
          <div className="space-y-2">
            {leaderboard.length === 0 && (
              <p className="text-xs text-gray-400 py-4 text-center">
                {language === "id" ? "Belum ada data." : "No data yet."}
              </p>
            )}
            {leaderboard.map((u, idx) => (
              <div
                key={u.user_id}
                data-testid={`leaderboard-${u.user_id}`}
                className={`flex items-center gap-3 p-2 rounded-lg border ${
                  u.user_id === currentUser?.id
                    ? "border-cyan-500/40 bg-cyan-500/5"
                    : "border-[#272E3F] bg-[#0F121C]"
                }`}
              >
                <span className="text-xs font-mono font-bold text-gray-400 w-5">
                  #{idx + 1}
                </span>
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="h-8 w-8 rounded-lg object-cover border border-[#272E3F]"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {u.name}
                  </div>
                  <div className="text-[10px] text-gray-400 truncate">{u.role}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-yellow-400 font-mono font-bold flex items-center gap-0.5">
                    <Star className="h-2.5 w-2.5" />
                    {u.total_xp}
                  </div>
                  <div className="text-[9px] text-gray-500 font-mono">Lv{u.max_level}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
