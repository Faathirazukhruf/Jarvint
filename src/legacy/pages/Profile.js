import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/button";
import {
  Sparkles,
  MapPin,
  Github,
  Globe,
  Twitter,
  Linkedin,
  Trophy,
  Hammer,
  Target,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Profile() {
  const { currentUser, setIsOnboardingOpen } = useAuth();
  const { t, language } = useLanguage();
  const [intelligence, setIntelligence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);

  const loadIntelligence = async () => {
    if (!currentUser?.id) return;
    try {
      setLoading(true);
      const res = await axios.get(
        `${BACKEND_URL}/api/intelligence/profile/${currentUser.id}?language=${language}`
      );
      setIntelligence(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reanalyze = async () => {
    if (!currentUser?.id) return;
    try {
      setReanalyzing(true);
      const res = await axios.post(
        `${BACKEND_URL}/api/intelligence/profile/${currentUser.id}/re-analyze?language=${language}`
      );
      setIntelligence(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setReanalyzing(false);
    }
  };

  useEffect(() => {
    loadIntelligence();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, language]);

  if (!currentUser) {
    return (
      <div className="p-8 text-sm text-gray-400" data-testid="profile-loading">
        {language === "id" ? "Memuat profil..." : "Loading profile..."}
      </div>
    );
  }

  const u = currentUser;
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="profile-page">
      {/* Header */}
      <div className="jarvint-card overflow-hidden">
        <div className="h-32 bg-gradient-to-br from-blue-600 via-indigo-700 to-cyan-500 relative">
          <div className="absolute inset-0 bg-black/25" />
        </div>
        <div className="p-6 -mt-12 relative flex flex-col md:flex-row gap-5 items-start">
          <img
            src={u.avatar}
            alt={u.name}
            className="h-24 w-24 rounded-2xl object-cover border-4 border-[#0F121C] shadow-xl"
          />
          <div className="flex-1">
            <h1 className="font-heading text-3xl font-bold text-white">{u.name}</h1>
            <p className="text-sm text-cyan-400 font-medium mt-0.5">{u.headline}</p>
            <div className="flex items-center gap-3 flex-wrap text-[11px] text-gray-400 font-mono mt-2">
              {u.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {u.location}
                </span>
              )}
              {u.availability && <span>· {u.availability}</span>}
              <span>· Profile Strength {u.profile_strength || 87}%</span>
            </div>
            <p className="text-xs text-gray-300 mt-3 max-w-2xl leading-relaxed">{u.bio}</p>
            <div className="flex items-center gap-3 mt-3">
              {u.social_links?.github && (
                <a
                  href={u.social_links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400"
                  data-testid="profile-github-link"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {u.social_links?.portfolio && (
                <a
                  href={u.social_links.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              {u.social_links?.twitter && (
                <a
                  href={u.social_links.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {u.social_links?.linkedin && (
                <a
                  href={u.social_links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
          <Button
            data-testid="edit-profile-btn"
            onClick={() => setIsOnboardingOpen(true)}
            variant="outline"
            size="sm"
            className="border-[#272E3F] bg-[#121520] text-gray-200 text-xs hover:bg-[#1A1E2E]"
          >
            {t.profile.editProfile}
          </Button>
        </div>
      </div>

      {/* Currently Building + Looking For */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="jarvint-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <Hammer className="h-4 w-4 text-cyan-400" />
            <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
              {t.profile.currentlyBuilding}
            </h3>
          </div>
          <p className="text-sm text-gray-200 leading-relaxed">{u.currently_building}</p>
        </div>
        <div className="jarvint-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-orange-400" />
            <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider">
              {t.profile.lookingFor}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {(u.looking_for || []).map((l) => (
              <span
                key={l}
                className="text-[11px] font-mono px-2 py-1 rounded bg-orange-500/10 border border-orange-500/25 text-orange-300"
              >
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Profile Intelligence */}
      <div
        data-testid="profile-intelligence-section"
        className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-indigo-500/5 p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h3 className="font-heading text-base font-bold text-white">
              {t.profile.intelligenceTitle}
            </h3>
            <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-mono font-bold text-cyan-400 border border-cyan-500/30">
              AI
            </span>
          </div>
          <Button
            data-testid="reanalyze-btn"
            onClick={reanalyze}
            disabled={reanalyzing}
            size="sm"
            className="bg-blue-600 hover:bg-blue-500 text-white text-[11px]"
          >
            {reanalyzing ? t.profile.analyzing : t.profile.reanalyzeBtn}
          </Button>
        </div>

        {loading && (
          <p className="text-xs text-gray-400">{t.profile.analyzing}</p>
        )}

        {intelligence && (
          <div className="space-y-4">
            <div>
              <p className="text-[10px] uppercase font-mono text-cyan-400 tracking-widest font-bold mb-1">
                {t.profile.positioning}
              </p>
              <p className="text-sm text-white leading-relaxed">
                {intelligence.positioning_statement}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1.5">
                  {t.profile.strengths}
                </p>
                <ul className="space-y-1">
                  {(intelligence.strengths || []).map((s, idx) => (
                    <li
                      key={idx}
                      data-testid={`strength-${idx}`}
                      className="text-xs text-gray-200 leading-snug"
                    >
                      ✓ {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1.5">
                  {t.profile.skillGaps}
                </p>
                <ul className="space-y-1">
                  {(intelligence.skill_gaps || []).map((s, idx) => (
                    <li
                      key={idx}
                      data-testid={`skill-gap-${idx}`}
                      className="text-xs text-gray-200 leading-snug"
                    >
                      ▲ {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1.5">
                {t.profile.recommendedNextSkills}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(intelligence.recommended_next_skills || []).map((s) => (
                  <span
                    key={s}
                    className="text-[11px] font-mono px-2 py-1 rounded bg-blue-500/10 border border-blue-500/25 text-blue-300"
                  >
                    + {s}
                  </span>
                ))}
              </div>
            </div>

            {(intelligence.recommended_people || []).length > 0 && (
              <div>
                <p className="text-[10px] uppercase font-mono text-gray-400 tracking-widest font-semibold mb-1.5">
                  {t.profile.recommendedPeople}
                </p>
                <div className="flex flex-wrap gap-2">
                  {intelligence.recommended_people.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#0F121C] border border-[#272E3F]"
                    >
                      <img src={p.avatar} alt={p.name} className="h-6 w-6 rounded object-cover" />
                      <div>
                        <div className="text-[11px] text-white font-semibold">{p.name}</div>
                        <div className="text-[9px] text-gray-400">{p.current_role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Skills / Experiences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="jarvint-card p-5">
          <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-3">
            {language === "id" ? "Keahlian" : "Skills"}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(u.skills || []).map((s) => (
              <span
                key={s}
                className="text-[11px] font-mono px-2 py-1 rounded bg-blue-500/10 border border-blue-500/25 text-blue-300"
              >
                {s}
              </span>
            ))}
          </div>
          <h4 className="font-heading text-xs font-bold text-white uppercase tracking-wider mt-4 mb-2">
            {t.profile.researchInterests}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(u.research_interests || []).map((s) => (
              <span
                key={s}
                className="text-[11px] font-mono px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/25 text-cyan-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="jarvint-card p-5">
          <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-3">
            {t.profile.experiences}
          </h3>
          <div className="space-y-3">
            {(u.experiences || []).map((exp) => (
              <div
                key={exp.id}
                className="p-3 rounded-lg border border-[#272E3F] bg-[#0F121C]"
              >
                <div className="text-sm font-semibold text-white">{exp.role}</div>
                <div className="text-[11px] text-gray-400 font-mono">
                  {exp.company} · {exp.period}
                </div>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Projects & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="jarvint-card p-5">
          <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-3">
            {t.profile.featuredProjects}
          </h3>
          <div className="space-y-2">
            {(u.featured_projects || []).map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-lg border border-[#272E3F] bg-[#0F121C]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-white">{p.title}</div>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-cyan-400"
                    >
                      <Github className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-gray-300 mt-1 leading-snug">{p.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {(p.skills || []).map((s) => (
                    <span
                      key={s}
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="jarvint-card p-5">
          <h3 className="font-heading text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-yellow-400" />
            {t.profile.achievements}
          </h3>
          <ul className="space-y-2">
            {(u.achievements || []).map((a, idx) => (
              <li
                key={idx}
                className="text-xs text-gray-200 leading-snug p-2 rounded bg-[#0F121C] border border-[#272E3F]"
              >
                🏆 {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
