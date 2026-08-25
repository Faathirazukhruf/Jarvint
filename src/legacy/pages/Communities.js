import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { Users2, Sparkles, ArrowUpRight } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CATEGORIES = [
  "All",
  "Artificial Intelligence",
  "Security & Defense",
  "Web3 & Blockchain",
  "Startups & Ventures",
  "Data & MLOps",
  "Open Source",
  "Infrastructure",
  "Research",
];

export default function Communities() {
  const { t, language } = useLanguage();
  const { currentUser } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState("All");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const url =
          selectedCat === "All"
            ? `${BACKEND_URL}/api/communities`
            : `${BACKEND_URL}/api/communities?category=${encodeURIComponent(selectedCat)}`;
        const res = await axios.get(url);
        setCommunities(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedCat]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="communities-page">
      <div>
        <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
          Jarvint Community Intelligence
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
          {t.communities.title}
        </h1>
        <p className="text-sm text-gray-400 mt-1 max-w-2xl">{t.communities.subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            data-testid={`community-cat-${c}`}
            onClick={() => setSelectedCat(c)}
            className={`text-[11px] px-3 py-1.5 rounded-full border transition-colors ${
              selectedCat === c
                ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200"
            }`}
          >
            {c === "All" ? t.communities.allCategories : c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading && (
          <div className="col-span-full text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Memuat komunitas..." : "Loading communities..."}
          </div>
        )}
        {!loading &&
          communities.map((c) => {
            const isMember = (c.members || []).includes(currentUser?.id);
            const desc = language === "id" ? c.description_id || c.description : c.description;
            const tagline = language === "id" ? c.tagline_id || c.tagline : c.tagline;
            return (
              <Link
                key={c.id}
                to={`/communities/${c.slug || c.id}`}
                data-testid={`community-card-${c.id}`}
                className="jarvint-card overflow-hidden hover:border-blue-500/40 transition-all group flex flex-col"
              >
                <div
                  className={`h-24 relative bg-gradient-to-br ${c.banner_gradient}`}
                >
                  <div className="absolute inset-0 bg-black/30" />
                  <div className="absolute top-3 right-3">
                    <span className="rounded bg-black/50 px-2 py-0.5 text-[10px] font-mono font-bold text-white border border-white/20">
                      {c.category}
                    </span>
                  </div>
                  <img
                    src={c.avatar}
                    alt={c.name}
                    className="absolute -bottom-5 left-4 h-14 w-14 rounded-xl object-cover border-2 border-[#0F121C]"
                  />
                </div>
                <div className="p-4 pt-8 flex flex-col flex-1">
                  <h3 className="font-heading text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {c.name}
                  </h3>
                  <p className="text-[11px] text-cyan-400 font-medium mt-0.5">{tagline}</p>
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                    {desc}
                  </p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#272E3F]">
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-300">
                      <Users2 className="h-3.5 w-3.5 text-blue-400" />
                      <span className="font-mono font-semibold">
                        {c.member_count.toLocaleString()}
                      </span>
                      <span className="text-gray-500">{t.communities.membersCount}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400">
                      {isMember ? (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                          {t.communities.joined}
                        </span>
                      ) : (
                        <>
                          <span>{t.communities.joinCommunity}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
      </div>

      <div className="jarvint-border-gradient p-4 rounded-xl flex items-center gap-3">
        <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
        <span className="text-xs text-gray-300">{t.communities.askAiPill}</span>
      </div>
    </div>
  );
}
