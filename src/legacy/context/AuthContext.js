import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const AuthContext = createContext();
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [demoUsers, setDemoUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [copilotInitialPrompt, setCopilotInitialPrompt] = useState("");

  const fetchCurrentUser = useCallback(async (userId) => {
    try {
      const url = userId 
        ? `${BACKEND_URL}/api/auth/current-user?user_id=${userId}`
        : `${BACKEND_URL}/api/auth/current-user`;
      const res = await axios.get(url);
      setCurrentUser(res.data);
    } catch (err) {
      console.error("Error fetching current user", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDemoUsers = useCallback(async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/auth/demo-users`);
      setDemoUsers(res.data || []);
    } catch (err) {
      console.error("Error fetching demo users", err);
    }
  }, []);

  useEffect(() => {
    const savedUserId = localStorage.getItem("jarvint_active_user");
    fetchCurrentUser(savedUserId);
    fetchDemoUsers();
  }, [fetchCurrentUser, fetchDemoUsers]);

  const switchUser = async (userId) => {
    try {
      setLoading(true);
      const res = await axios.post(`${BACKEND_URL}/api/auth/switch-user/${userId}`);
      setCurrentUser(res.data.user);
      localStorage.setItem("jarvint_active_user", userId);
    } catch (err) {
      console.error("Error switching user", err);
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async (formData) => {
    try {
      setLoading(true);
      const res = await axios.post(`${BACKEND_URL}/api/auth/onboarding`, formData);
      setCurrentUser(res.data.user);
      setIsOnboardingOpen(false);
      return res.data.user;
    } catch (err) {
      console.error("Error saving onboarding", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const triggerCopilotWithPrompt = (promptText) => {
    setCopilotInitialPrompt(promptText);
    setIsCopilotOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        demoUsers,
        loading,
        switchUser,
        completeOnboarding,
        fetchCurrentUser,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isCopilotOpen,
        setIsCopilotOpen,
        copilotInitialPrompt,
        setCopilotInitialPrompt,
        triggerCopilotWithPrompt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};