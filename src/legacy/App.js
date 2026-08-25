import React, { useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/layout/Navbar";
import { Sidebar } from "./components/layout/Sidebar";
import { OnboardingWizardModal } from "./components/onboarding/OnboardingWizardModal";
import { JarvintCopilotDrawer } from "./components/copilot/JarvintCopilotDrawer";
import Dashboard from "./pages/Dashboard";
import Discover from "./pages/Discover";
import Communities from "./pages/Communities";
import CommunityDetail from "./pages/CommunityDetail";
import Opportunities from "./pages/Opportunities";
import BuildTogether from "./pages/BuildTogether";
import ProjectDetail from "./pages/ProjectDetail";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Landing from "./pages/Landing";
import Feed from "./pages/Feed";
import Learn from "./pages/Learn";
import TrackDetail from "./pages/TrackDetail";
import { PaymentSuccess, PaymentCancel } from "./pages/Payment";

const AppShell = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#090A0F] text-white flex flex-col" data-testid="app-shell">
      <Navbar />
      <div className="flex flex-1 min-h-[calc(100vh-4rem)]">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden" data-testid="main-content-area">
          {children}
        </main>
      </div>
      <OnboardingWizardModal />
      <JarvintCopilotDrawer />
    </div>
  );
};

const OnboardingAutoTrigger = () => {
  const { currentUser, setIsOnboardingOpen, loading } = useAuth();
  useEffect(() => {
    if (loading) return;
    const firstRun = !localStorage.getItem("jarvint_onboarding_seen");
    if (firstRun) {
      setIsOnboardingOpen(true);
      localStorage.setItem("jarvint_onboarding_seen", "true");
    }
  }, [loading, setIsOnboardingOpen]);
  return null;
};

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            theme="dark"
            position="top-right"
            richColors
            toastOptions={{
              style: {
                background: "#121520",
                border: "1px solid #272E3F",
                color: "#F8FAFC",
              },
            }}
          />
          <OnboardingAutoTrigger />
          <Routes>
            <Route path="/landing" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <AppShell>
                  <Dashboard />
                </AppShell>
              }
            />
            <Route
              path="/feed"
              element={
                <AppShell>
                  <Feed />
                </AppShell>
              }
            />
            <Route
              path="/learn"
              element={
                <AppShell>
                  <Learn />
                </AppShell>
              }
            />
            <Route
              path="/learn/:trackId"
              element={
                <AppShell>
                  <TrackDetail />
                </AppShell>
              }
            />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />
            <Route
              path="/discover"
              element={
                <AppShell>
                  <Discover />
                </AppShell>
              }
            />
            <Route
              path="/communities"
              element={
                <AppShell>
                  <Communities />
                </AppShell>
              }
            />
            <Route
              path="/communities/:id"
              element={
                <AppShell>
                  <CommunityDetail />
                </AppShell>
              }
            />
            <Route
              path="/opportunities"
              element={
                <AppShell>
                  <Opportunities />
                </AppShell>
              }
            />
            <Route
              path="/build-together"
              element={
                <AppShell>
                  <BuildTogether />
                </AppShell>
              }
            />
            <Route
              path="/build-together/:id"
              element={
                <AppShell>
                  <ProjectDetail />
                </AppShell>
              }
            />
            <Route
              path="/profile"
              element={
                <AppShell>
                  <Profile />
                </AppShell>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
