import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Sparkles, Check, ArrowRight, Shield, Cpu, Code2, Database } from "lucide-react";
import { toast } from "sonner";

const TECH_INTERESTS = [
  { id: "ai_agents", label: "AI Agents", icon: Cpu },
  { id: "cybersecurity", label: "Cybersecurity", icon: Shield },
  { id: "web3", label: "Web3", icon: Database },
  { id: "backend", label: "Backend Engineering", icon: Code2 },
  { id: "data_science", label: "Data Science & Quant", icon: Database },
  { id: "distributed_systems", label: "Distributed Systems", icon: Cpu },
  { id: "mlops", label: "MLOps & Infra", icon: Code2 },
  { id: "ui_ux", label: "AI UX & DevTools", icon: Sparkles },
];

export const OnboardingWizardModal = () => {
  const { isOnboardingOpen, setIsOnboardingOpen, completeOnboarding, triggerCopilotWithPrompt } = useAuth();
  const { t, language } = useLanguage();

  const [step, setStep] = useState(1);
  const [targetRole, setTargetRole] = useState("AI Security Engineer");
  const [selectedInterests, setSelectedInterests] = useState(["AI Agents", "Cybersecurity", "Web3", "Backend Engineering"]);
  const [currentlyBuilding, setCurrentlyBuilding] = useState("AI-powered cybersecurity platform (Autonomous vulnerability detection)");
  const [skills, setSkills] = useState(["Python", "AI Agents", "Cybersecurity", "FastAPI", "Penetration Testing"]);
  const [newSkill, setNewSkill] = useState("");
  const [availability, setAvailability] = useState("15-20 hrs/week");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleInterest = (interestName) => {
    if (selectedInterests.includes(interestName)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interestName));
    } else {
      setSelectedInterests([...selectedInterests, interestName]);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleComplete = async () => {
    try {
      setIsSubmitting(true);
      await completeOnboarding({
        target_role: targetRole,
        interests: selectedInterests,
        currently_building: currentlyBuilding,
        skills: skills,
        availability: availability,
        name: "Faathir Azukhruf",
        bio: "Building autonomous AI security agents and vulnerability synthesis systems. Passionate about LangChain, zero-day threat emulation, and high-throughput backend architecture.",
      });
      toast.success(
        language === "id"
          ? "Profile Intelligence aktif! AI siap memandu langkah builder Anda."
          : "Profile Intelligence activated! AI is now tuned to your journey."
      );
      setIsOnboardingOpen(false);
      // Trigger killer demo prompt suggestion in toast
      setTimeout(() => {
        toast(
          language === "id"
            ? "💡 Coba tanyakan Jarvint Intelligence untuk mencari tim & peluang!"
            : "💡 Ask Jarvint Intelligence to discover collaborators & opportunities!",
          {
            action: {
              label: language === "id" ? "Buka Copilot" : "Open Copilot",
              onClick: () =>
                triggerCopilotWithPrompt(
                  language === "id"
                    ? "Saya ingin membangun startup AI Cybersecurity. Bantu saya menemukan tim, peluang, dan skill yang dibutuhkan."
                    : "I want to build an AI cybersecurity startup. Help me find the people, opportunities and skills I need."
                ),
            },
          }
        );
      }, 600);
    } catch (err) {
      toast.error("Failed to complete onboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyPreset = (role, buildingDefault, defaultSkills) => {
    setTargetRole(role);
    setCurrentlyBuilding(buildingDefault);
    setSkills(defaultSkills);
  };

  return (
    <Dialog open={isOnboardingOpen} onOpenChange={setIsOnboardingOpen}>
      <DialogContent
        data-testid="onboarding-modal"
        className="max-w-2xl bg-[#0F121C] border-[#272E3F] text-white p-6 sm:p-8"
      >
        <DialogHeader className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white shadow-md">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-semibold">
              Jarvint Onboarding Wizard
            </span>
          </div>
          <DialogTitle className="font-heading text-xl sm:text-2xl text-white">
            {t.onboarding.title}
          </DialogTitle>
          <DialogDescription className="text-gray-400 text-xs sm:text-sm">
            {t.onboarding.subtitle}
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#272E3F]/80">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                  step === s
                    ? "bg-blue-600 text-white ring-4 ring-blue-500/20"
                    : step > s
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    : "bg-[#1A1E2E] text-gray-500 border border-[#272E3F]"
                }`}
              >
                {step > s ? <Check className="h-3.5 w-3.5" /> : s}
              </div>
              <span
                className={`hidden sm:inline text-[11px] font-medium ${
                  step === s ? "text-white" : "text-gray-500"
                }`}
              >
                {s === 1
                  ? "Role Target"
                  : s === 2
                  ? "Interests"
                  : s === 3
                  ? "Building"
                  : "Skills"}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Target Role */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <label className="text-sm font-semibold text-gray-200 block">
              {t.onboarding.step1Title}
            </label>
            <Input
              data-testid="onboarding-role-input"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder={t.onboarding.step1Placeholder}
              className="bg-[#121520] border-[#272E3F] text-white text-sm focus:border-blue-500 h-11"
            />

            {/* Quick Presets */}
            <div className="pt-2">
              <p className="text-[11px] text-gray-400 font-medium mb-2">
                {t.onboarding.quickPresets}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="preset-ai-security"
                  onClick={() =>
                    applyPreset(
                      "AI Security Engineer",
                      "AI-powered cybersecurity platform (Autonomous vulnerability detection)",
                      ["Python", "AI Agents", "Cybersecurity", "FastAPI", "Penetration Testing"]
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-600/10 hover:bg-blue-600/20 text-blue-300 transition-colors"
                >
                  ⚡ AI Security Engineer (Killer Demo Default)
                </button>
                <button
                  type="button"
                  data-testid="preset-fullstack-ai"
                  onClick={() =>
                    applyPreset(
                      "Fullstack AI Architect",
                      "Agentic Finance Assistant — Autonomous portfolio intelligence",
                      ["TypeScript", "React", "Next.js", "Python", "FastAPI"]
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-gray-300 transition-colors"
                >
                  ⚡ Fullstack AI Architect
                </button>
                <button
                  type="button"
                  data-testid="preset-web3-dev"
                  onClick={() =>
                    applyPreset(
                      "Web3 Protocol Engineer",
                      "Web3 Security Monitor — Sub-second mempool listener",
                      ["Rust", "Solidity", "Go", "EVM", "Distributed Systems"]
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#272E3F] bg-[#121520] hover:bg-[#1A1E2E] text-gray-300 transition-colors"
                >
                  ⚡ Web3 Protocol Dev
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Interests Selection */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <label className="text-sm font-semibold text-gray-200 block">
              {t.onboarding.step2Title}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5">
              {TECH_INTERESTS.map((item) => {
                const isSelected = selectedInterests.includes(item.label);
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    data-testid={`interest-chip-${item.id}`}
                    onClick={() => toggleInterest(item.label)}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? "border-cyan-500/50 bg-gradient-to-r from-blue-600/20 to-cyan-500/15 text-white font-medium"
                        : "border-[#272E3F] bg-[#121520] text-gray-400 hover:text-gray-200 hover:bg-[#1A1E2E]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isSelected ? "text-cyan-400" : "text-gray-500"
                      }`}
                    />
                    <span className="text-xs">{item.label}</span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-cyan-400 ml-auto" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: What are you building? */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <label className="text-sm font-semibold text-gray-200 block">
              {t.onboarding.step3Title}
            </label>
            <Textarea
              data-testid="onboarding-building-input"
              rows={4}
              value={currentlyBuilding}
              onChange={(e) => setCurrentlyBuilding(e.target.value)}
              placeholder={t.onboarding.step3Placeholder}
              className="bg-[#121520] border-[#272E3F] text-white text-sm focus:border-blue-500 resize-none"
            />
            <p className="text-[11px] text-gray-400">
              {language === "id"
                ? "Jarvint akan menggunakan deskripsi ini untuk mencocokkan kolaborator yang memiliki keahlian komplementer."
                : "Jarvint will use this to match candidate collaborators with complementary technical depth."}
            </p>
          </div>
        )}

        {/* Step 4: Skills & Availability */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <label className="text-sm font-semibold text-gray-200 block mb-2">
                {t.onboarding.step4Title}
              </label>
              <div className="flex gap-2 mb-3">
                <Input
                  data-testid="onboarding-new-skill-input"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  placeholder="Add skill (e.g. LangGraph, Rust, PyTorch)..."
                  className="bg-[#121520] border-[#272E3F] text-white text-xs h-9"
                />
                <Button
                  type="button"
                  size="sm"
                  data-testid="onboarding-add-skill-btn"
                  onClick={addSkill}
                  className="bg-blue-600 hover:bg-blue-500 text-xs px-3"
                >
                  + Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-[#121520] rounded-lg border border-[#272E3F]">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 text-xs font-mono"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(s)}
                      className="text-gray-400 hover:text-white"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-300 font-medium block mb-1">
                {t.onboarding.availability}
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full bg-[#121520] border border-[#272E3F] rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
              >
                <option value="5-10 hrs/week">5-10 hrs/week (Advisory / Weekend)</option>
                <option value="15-20 hrs/week">15-20 hrs/week (Active Co-building)</option>
                <option value="30+ hrs/week">30+ hrs/week (Full-Time Founder)</option>
              </select>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 mt-4 border-t border-[#272E3F]">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep(step - 1)}
              className="border-[#272E3F] text-gray-300 text-xs hover:bg-[#121520]"
            >
              &larr; Back
            </Button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <Button
              type="button"
              size="sm"
              data-testid="onboarding-next-btn"
              onClick={() => setStep(step + 1)}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs flex items-center gap-1.5 px-4"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              data-testid="onboarding-finish-btn"
              onClick={handleComplete}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold flex items-center gap-2 px-5 py-2 shadow-lg shadow-blue-500/25"
            >
              <Sparkles className="h-4 w-4 animate-spin text-cyan-200" />
              <span>{isSubmitting ? t.onboarding.synthesizing : t.onboarding.completeBtn}</span>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};