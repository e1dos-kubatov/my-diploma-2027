import * as React from "react";
import { api, setToken, getToken } from "@/lib/api";
import type { Employee, Hotel, Me, Permissions } from "@/lib/types";
import { useQueryClient } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";

export interface RegisterInput {
  hotelName: string; propertyType: string; address: string; city: string; phone: string;
  firstName: string; lastName: string; email: string; password: string; roomsPerFloor: number[]; locale: string;
}

interface AuthValue {
  me: Employee | null;
  hotel: Hotel | null;
  perms: Permissions;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
  reload: () => Promise<void>;
}

const AuthContext = React.createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const { locale } = useI18n();
  const [state, setState] = React.useState<Me | null>(null);
  const [loading, setLoading] = React.useState<boolean>(Boolean(getToken()));

  const reload = React.useCallback(async () => {
    if (!getToken()) {
      setState(null);
      setLoading(false);
      return;
    }
    try {
      setState(await api<Me>("/auth/me"));
    } catch {
      setToken(null);
      setState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void reload();
    const onLogout = () => setState(null);
    window.addEventListener("hotelwork:logout", onLogout);
    return () => window.removeEventListener("hotelwork:logout", onLogout);
  }, [reload]);

  // Keep the server informed about the interface language: notifications and e-mails use it.
  const uid = state?.user.id;
  const saved = state?.user.locale;
  React.useEffect(() => {
    if (uid && saved && saved !== locale) {
      api("/auth/locale", { method: "PUT", body: { locale } }).catch(() => undefined);
    }
  }, [uid, saved, locale]);

  const finish = async (res: { token: string }) => {
    setToken(res.token);
    qc.clear();
    await reload();
  };

  const value: AuthValue = {
    me: state?.user ?? null,
    hotel: state?.hotel ?? null,
    perms: state?.permissions ?? {},
    loading,
    login: async (email, password) => finish(await api<{ token: string }>("/auth/login", { body: { email, password } })),
    loginWithGoogle: async (credential) => finish(await api<{ token: string }>("/auth/google", { body: { credential } })),
    register: async (input) => finish(await api<{ token: string }>("/auth/register", { body: input })),
    logout: () => {
      setToken(null);
      setState(null);
      qc.clear();
    },
    reload,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
