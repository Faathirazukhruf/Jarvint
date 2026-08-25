import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Sparkles, LogIn } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Login() {
  const { fetchCurrentUser } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState("faathir@jarvint.network");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e?.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(`${BACKEND_URL}/api/auth/login`, { email, password });
      const userId = res.data?.user?.id;
      if (userId) {
        localStorage.setItem("jarvint_active_user", userId);
        await fetchCurrentUser(userId);
      }
      toast.success(language === "id" ? "Selamat datang kembali!" : "Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error("Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async () => {
    localStorage.setItem("jarvint_active_user", "user-faathir");
    await fetchCurrentUser("user-faathir");
    toast.success(language === "id" ? "Masuk sebagai builder demo" : "Signed in as demo builder");
    navigate("/");
  };

  return (
    <div
      className="min-h-screen bg-[#090A0F] flex flex-col items-center justify-center p-6"
      data-testid="login-page"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500">
              <span className="font-heading font-black text-lg text-white">J</span>
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tight text-white">
              JARVINT
            </span>
          </div>
          <p className="text-xs text-cyan-400 font-mono uppercase tracking-widest">
            {t.brand.tagline}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">{t.brand.subtagline}</p>
        </div>

        <form
          onSubmit={submit}
          className="jarvint-card p-6 space-y-3"
          data-testid="login-form"
        >
          <h1 className="font-heading text-lg text-white font-bold">
            {language === "id" ? "Masuk sebagai Builder" : "Sign in as Builder"}
          </h1>
          <div>
            <label className="text-[11px] text-gray-300 mb-1 block">Email</label>
            <Input
              data-testid="login-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#0F121C] border-[#272E3F] text-white text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-300 mb-1 block">Password</label>
            <Input
              data-testid="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0F121C] border-[#272E3F] text-white text-sm"
            />
          </div>
          <Button
            data-testid="login-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs"
          >
            <LogIn className="h-3.5 w-3.5 mr-1.5" />
            {loading ? "..." : language === "id" ? "Masuk" : "Sign In"}
          </Button>
          <div className="text-[10px] text-gray-500 font-mono text-center">— OR —</div>
          <Button
            data-testid="quick-demo-login"
            type="button"
            onClick={quickDemoLogin}
            variant="outline"
            className="w-full border-[#272E3F] bg-[#121520] text-gray-200 hover:bg-[#1A1E2E] text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-cyan-400" />
            {language === "id"
              ? "Masuk Cepat sebagai Demo Builder"
              : "Quick Demo Builder Sign-in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
