import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Input } from "../components/ui/input";
import {
  Heart,
  MessageCircle,
  Share2,
  Image as ImageIcon,
  Send,
  Sparkles,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const timeAgo = (iso, lang) => {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return lang === "id" ? "baru saja" : "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}${lang === "id" ? " menit" : "m"}`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}${lang === "id" ? " jam" : "h"}`;
  return `${Math.floor(diff / 86400)}${lang === "id" ? " hari" : "d"}`;
};

export default function Feed() {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tags, setTags] = useState("");
  const [posting, setPosting] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});

  const load = async () => {
    if (!currentUser?.id) return;
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/feed?user_id=${currentUser.id}`);
      setPosts(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const submitPost = async () => {
    if (!content.trim()) {
      toast.error(language === "id" ? "Isi post tidak boleh kosong." : "Post content is required.");
      return;
    }
    try {
      setPosting(true);
      await axios.post(`${BACKEND_URL}/api/feed`, {
        author_id: currentUser.id,
        content: content.trim(),
        image_url: imageUrl.trim(),
        tags: tags.trim(),
      });
      setContent("");
      setImageUrl("");
      setTags("");
      setShowImageInput(false);
      toast.success(language === "id" ? "Post dibagikan!" : "Post shared!");
      await load();
    } catch (err) {
      toast.error("Failed to post.");
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (postId) => {
    try {
      const res = await axios.post(`${BACKEND_URL}/api/feed/${postId}/like`, {
        user_id: currentUser.id,
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...res.data, is_liked: res.data.is_liked } : p)));
    } catch (err) {
      console.error(err);
    }
  };

  const submitComment = async (postId) => {
    const text = commentDrafts[postId];
    if (!text?.trim()) return;
    try {
      const res = await axios.post(`${BACKEND_URL}/api/feed/${postId}/comment`, {
        author_id: currentUser.id,
        content: text.trim(),
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? res.data : p)));
      setCommentDrafts({ ...commentDrafts, [postId]: "" });
    } catch (err) {
      console.error(err);
    }
  };

  const sharePost = async (post) => {
    const url = `${window.location.origin}/feed#${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Jarvint Feed", text: post.content, url });
      } catch (_) {
        // User cancelled or share not available
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(language === "id" ? "Link disalin!" : "Link copied!");
    } catch (_) {
      toast.info(url);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="feed-page">
      <div>
        <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
          Jarvint Builder Feed
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
          {language === "id" ? "Beranda" : "Feed"}
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {language === "id"
            ? "Bagikan pencapaian, pertanyaan, atau apapun yang sedang Anda bangun."
            : "Share wins, questions, or whatever you're building right now."}
        </p>
      </div>

      {/* Composer */}
      <div className="jarvint-card p-4">
        <div className="flex gap-3">
          <img
            src={currentUser?.avatar}
            alt={currentUser?.name}
            className="h-10 w-10 rounded-lg object-cover border border-[#272E3F] shrink-0"
          />
          <div className="flex-1 space-y-2">
            <Textarea
              data-testid="feed-composer-content"
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                language === "id"
                  ? `Apa yang sedang Anda bangun, ${currentUser?.name?.split(" ")[0]}?`
                  : `What are you building, ${currentUser?.name?.split(" ")[0]}?`
              }
              className="bg-[#0F121C] border-[#272E3F] text-white text-sm resize-none"
            />
            {showImageInput && (
              <Input
                data-testid="feed-composer-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder={
                  language === "id"
                    ? "URL gambar (opsional)..."
                    : "Image URL (optional)..."
                }
                className="bg-[#0F121C] border-[#272E3F] text-white text-xs h-8"
              />
            )}
            <Input
              data-testid="feed-composer-tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder={
                language === "id"
                  ? "Tag (comma separated): AI, Web3, Design..."
                  : "Tags (comma separated): AI, Web3, Design..."
              }
              className="bg-[#0F121C] border-[#272E3F] text-white text-xs h-8"
            />
            <div className="flex items-center justify-between">
              <button
                type="button"
                data-testid="feed-toggle-image"
                onClick={() => setShowImageInput(!showImageInput)}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                {showImageInput ? language === "id" ? "Sembunyikan gambar" : "Hide image" : language === "id" ? "Tambah gambar" : "Add image"}
              </button>
              <Button
                data-testid="feed-post-btn"
                onClick={submitPost}
                disabled={posting || !content.trim()}
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                {posting ? "..." : language === "id" ? "Bagikan" : "Share"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Posts feed */}
      <div className="space-y-4">
        {loading && (
          <div className="text-center text-sm text-gray-400 py-10">
            {language === "id" ? "Memuat feed..." : "Loading feed..."}
          </div>
        )}
        {!loading && posts.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-10 jarvint-card">
            {language === "id" ? "Belum ada post. Jadilah yang pertama!" : "No posts yet. Be the first!"}
          </div>
        )}
        {!loading &&
          posts.map((post) => (
            <div
              key={post.id}
              id={post.id}
              data-testid={`feed-post-${post.id}`}
              className="jarvint-card p-4"
            >
              <div className="flex items-start gap-3">
                <img
                  src={post.author_avatar}
                  alt={post.author_name}
                  className="h-10 w-10 rounded-lg object-cover border border-[#272E3F]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white">
                      {post.author_name}
                    </span>
                    <span className="text-[11px] text-gray-500 font-mono">
                      · {post.author_role} · {timeAgo(post.created_at, language)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-200 mt-2 leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>
                  {post.image_url && (
                    <img
                      src={post.image_url}
                      alt="Post attachment"
                      className="mt-3 rounded-lg border border-[#272E3F] max-h-80 object-cover w-full"
                    />
                  )}
                  {(post.tags || []).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {post.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300"
                        >
                          <Tag className="inline h-2.5 w-2.5 mr-0.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[#272E3F]/60">
                    <button
                      data-testid={`like-btn-${post.id}`}
                      onClick={() => toggleLike(post.id)}
                      className={`flex items-center gap-1.5 text-xs transition-colors ${
                        post.is_liked
                          ? "text-pink-400 hover:text-pink-300"
                          : "text-gray-400 hover:text-pink-400"
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${post.is_liked ? "fill-pink-400" : ""}`}
                      />
                      <span>{post.likes}</span>
                    </button>
                    <button
                      data-testid={`comment-toggle-${post.id}`}
                      onClick={() =>
                        setExpandedComments({
                          ...expandedComments,
                          [post.id]: !expandedComments[post.id],
                        })
                      }
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-cyan-400"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{post.comments_count || 0}</span>
                    </button>
                    <button
                      data-testid={`share-btn-${post.id}`}
                      onClick={() => sharePost(post)}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-cyan-400"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>{language === "id" ? "Bagi" : "Share"}</span>
                    </button>
                  </div>

                  {expandedComments[post.id] && (
                    <div className="mt-3 space-y-2">
                      {(post.comments || []).map((c) => (
                        <div
                          key={c.id}
                          className="p-2.5 rounded-lg bg-[#0F121C] border border-[#272E3F] flex gap-2"
                        >
                          <img
                            src={c.author_avatar}
                            alt={c.author_name}
                            className="h-6 w-6 rounded object-cover"
                          />
                          <div>
                            <div className="text-[11px] text-white font-semibold">
                              {c.author_name}
                            </div>
                            <p className="text-[11px] text-gray-300 mt-0.5 leading-relaxed">
                              {c.content}
                            </p>
                          </div>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <Input
                          data-testid={`comment-input-${post.id}`}
                          value={commentDrafts[post.id] || ""}
                          onChange={(e) =>
                            setCommentDrafts({ ...commentDrafts, [post.id]: e.target.value })
                          }
                          onKeyDown={(e) => e.key === "Enter" && submitComment(post.id)}
                          placeholder={
                            language === "id" ? "Tulis komentar..." : "Write a comment..."
                          }
                          className="bg-[#0F121C] border-[#272E3F] text-white text-xs h-8"
                        />
                        <Button
                          data-testid={`comment-send-${post.id}`}
                          size="sm"
                          onClick={() => submitComment(post.id)}
                          className="bg-blue-600 hover:bg-blue-500 text-white h-8 text-xs px-3"
                        >
                          <Send className="h-3 w-3" />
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
