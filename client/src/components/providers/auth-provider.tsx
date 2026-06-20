"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api-client";

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  name?: string | null;
  avatarUrl?: string | null;
  rating?: number;
  createdAt?: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser | null>;
  signUp: (
    email: string,
    username: string,
    password: string,
  ) => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "af_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  const refresh = React.useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const res = await api.get<{ user: AuthUser }>("/api/auth/me");
      setUser(res.user);
    } catch {
      if (typeof window !== "undefined") localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const signIn = React.useCallback<AuthContextValue["signIn"]>(
    async (email, password) => {
      try {
        const res = await api.post<{ user: AuthUser; token: string }>(
          "/api/auth/login",
          { email, password },
        );
        localStorage.setItem(TOKEN_KEY, res.token);
        setUser(res.user);
        toast.success(`Welcome back, ${res.user.username}!`);
        return res.user;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Invalid credentials";
        toast.error(msg);
        return null;
      }
    },
    [],
  );

  const signUp = React.useCallback<AuthContextValue["signUp"]>(
    async (email, username, password) => {
      try {
        const res = await api.post<{ user: AuthUser; token: string }>(
          "/api/auth/register",
          { email, username, password },
        );
        localStorage.setItem(TOKEN_KEY, res.token);
        setUser(res.user);
        toast.success(`Welcome to AlgoForge, ${res.user.username}!`);
        return res.user;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not sign up";
        toast.error(msg);
        return null;
      }
    },
    [],
  );

  const signOut = React.useCallback(async () => {
    try {
      await api.post("/api/auth/logout", {});
    } catch {
      /* ignore */
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    router.push("/");
    toast.success("Signed out");
  }, [router]);

  const value = React.useMemo(
    () => ({ user, isLoading, signIn, signUp, signOut, refresh }),
    [user, isLoading, signIn, signUp, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}