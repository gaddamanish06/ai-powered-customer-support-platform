import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = "ai_support_auth_token";
const STORAGE_USER_KEY = "ai_support_auth_user";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Auth still works for the current session if browser storage is unavailable.
  }
}

function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage cleanup failures in restricted browser contexts.
  }
}

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function createMockToken() {
  return `mock_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedToken = readStorage(STORAGE_TOKEN_KEY);
    const storedUser = safeJsonParse(readStorage(STORAGE_USER_KEY), null);
    if (storedToken) setToken(storedToken);
    if (storedUser) setUser(storedUser);
  }, []);

  const isAuthenticated = Boolean(token);

  const login = async ({ email }) => {
    const newToken = createMockToken();
    const newUser = { email };
    writeStorage(STORAGE_TOKEN_KEY, newToken);
    writeStorage(STORAGE_USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const signup = async ({ email }) => {
    // In a real app, this would call the backend.
    await login({ email });
  };

  const logout = () => {
    removeStorage(STORAGE_TOKEN_KEY);
    removeStorage(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ token, user, isAuthenticated, login, signup, logout }),
    [token, user, isAuthenticated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

