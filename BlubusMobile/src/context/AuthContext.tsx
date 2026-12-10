import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Match your backend shape
export type User = {
  first_name: string;
  last_name: string;
  user_id: string;
  dob?: string;
  gender?: string;
  address?: string;
  mobile?: string;
  email?: string;
  user_role?: string;
  photo_url?: string;
};

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  bootstrapping: boolean;
};

type SignInPayload = {
  user: User;
  accessToken?: string | null;
  refreshToken?: string | null;
};

type AuthContextType = AuthState & {
  signIn: (p: SignInPayload) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (u: Partial<User>) => Promise<void>;
};

const STORAGE = {
  user: "@blubus:user",
  at: "@blubus:access_token",
  rt: "@blubus:refresh_token",
} as const;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null, accessToken: null, refreshToken: null, bootstrapping: true,
  });

  // Restore on boot
  useEffect(() => {
    (async () => {
      try {
        const [u, at, rt] = await Promise.all([
          AsyncStorage.getItem(STORAGE.user),
          AsyncStorage.getItem(STORAGE.at),
          AsyncStorage.getItem(STORAGE.rt),
        ]);
        const parsed = u ? JSON.parse(u) : null;
        const actual = parsed?.user ? parsed.user : parsed;
        setState({ user: actual, accessToken: at, refreshToken: rt, bootstrapping: false });
      } catch {
        setState((s) => ({ ...s, bootstrapping: false }));
      }
    })();
  }, []);

  const signIn = useCallback(async ({ user, accessToken = null, refreshToken = null }: SignInPayload) => {
    await Promise.all([
      AsyncStorage.setItem(STORAGE.user, JSON.stringify(user)),
      accessToken ? AsyncStorage.setItem(STORAGE.at, accessToken) : AsyncStorage.removeItem(STORAGE.at),
      refreshToken ? AsyncStorage.setItem(STORAGE.rt, refreshToken) : AsyncStorage.removeItem(STORAGE.rt),
    ]);
    setState({ user, accessToken, refreshToken, bootstrapping: false });
  }, []);

  const signOut = useCallback(async () => {
    await Promise.all([
      AsyncStorage.removeItem(STORAGE.user),
      AsyncStorage.removeItem(STORAGE.at),
      AsyncStorage.removeItem(STORAGE.rt),
    ]);
    setState({ user: null, accessToken: null, refreshToken: null, bootstrapping: false });
  }, []);

  const updateUser = useCallback(async (patch: Partial<User>) => {
    setState((prev) => {
      const nextUser = prev.user ? { ...prev.user, ...patch } : null;
      if (nextUser) AsyncStorage.setItem(STORAGE.user, JSON.stringify(nextUser));
      return { ...prev, user: nextUser };
    });
  }, []);

  const value = useMemo(() => ({ ...state, signIn, signOut, updateUser }), [state, signIn, signOut, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
